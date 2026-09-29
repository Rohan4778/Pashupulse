import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Compass,
  Maximize2,
  Minimize2,
  RotateCcw,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Activity,
  Syringe,
  Bug,
  X,
  ExternalLink,
  Radio,
  Layers,
  FileText
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../../theme/ThemeContext';
import { useLanguage } from '../../../i18n/LanguageContext';
import {
  GIS_UI_STRINGS,
  localizeDistrictName,
  localizeQuarantineStatus,
  localizeRiskLevelBadge,
} from '../../../i18n/gisLocalizer';
import { localizeCondition } from '../../../i18n/clinicalLocalizer';

import {
  DistrictRiskZone,
  DistrictCaseStat,
  VaccinationProgressData,
  OutbreakCluster
} from '../types/officer.types';
import { GisCaseMarker, officerApi } from '../../../services/api/officerApi';
import {
  normalizeDistrictName,
  getDistrictPolygonStyle,
  DistrictGeoData
} from '../utils/districtGeoUtils';
import maharashtraGeoData from '../../../assets/geo/maharashtra-districts.json';
import { MAHARASHTRA_DISTRICTS_METADATA } from '../../../shared/constants/maharashtraDistricts';

interface MaharashtraGeoMapProps {
  riskZones: DistrictRiskZone[];
  districtStats: DistrictCaseStat[];
  vaccinationProgress: VaccinationProgressData[];
  outbreakClusters?: OutbreakCluster[];
  activeFilter: 'all' | 'high' | 'medium' | 'low';
  activeLayer: 'epidemic' | 'vaccine' | 'vector';
  onLayerChange: (layer: 'epidemic' | 'vaccine' | 'vector') => void;
  onDistrictSelect?: (districtName: string | null) => void;
  selectedDistrictName?: string | null;
}

export const MaharashtraGeoMap: React.FC<MaharashtraGeoMapProps> = ({
  riskZones,
  districtStats,
  vaccinationProgress,
  outbreakClusters = [],
  activeFilter,
  activeLayer,
  onLayerChange,
  onDistrictSelect,
  selectedDistrictName: externalSelectedDistrict,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const geoJsonLayerRef = useRef<L.GeoJSON | null>(null);
  const markersLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const clustersLayerGroupRef = useRef<L.LayerGroup | null>(null);

  const { resolvedTheme } = useTheme();
  const { language } = useLanguage();
  const navigate = useNavigate();

  const [hoveredDistrict, setHoveredDistrict] = useState<string | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(
    externalSelectedDistrict || null
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCaseMarkers, setShowCaseMarkers] = useState(true);
  const [showContainmentRings, setShowContainmentRings] = useState(true);
  const [caseMarkers, setCaseMarkers] = useState<GisCaseMarker[]>([]);

  useEffect(() => {
    if (externalSelectedDistrict !== undefined) {
      setSelectedDistrict(externalSelectedDistrict);
    }
  }, [externalSelectedDistrict]);

  useEffect(() => {
    let isMounted = true;
    const loadMarkers = async () => {
      try {
        const res = await officerApi.getGisCaseMarkers();
        if (isMounted && res.success && res.data) {
          setCaseMarkers(res.data);
        }
      } catch (err) {
        console.error('Failed to load GIS case markers:', err);
      }
    };
    loadMarkers();
    return () => {
      isMounted = false;
    };
  }, []);

  const districtLookup = useMemo(() => {
    const map = new Map<string, DistrictGeoData>();

    Object.entries(MAHARASHTRA_DISTRICTS_METADATA).forEach(([name, meta]) => {
      const canonical = normalizeDistrictName(name);
      map.set(canonical, {
        districtName: canonical,
        centroid: { lat: meta.lat, lng: meta.lng },
        riskLevel: 'neutral',
        riskScore: 0,
        activeCases: 0,
        dominantDisease: 'Routine Surveillance',
        vaccinationCoverage: 0,
        quarantineStatus: 'Normal',
        ringVaccinationStatus: 'Routine Surveillance',
      });
    });

    riskZones.forEach((z) => {
      const canonical = normalizeDistrictName(z.district);
      const existing = map.get(canonical);
      const riskLevel =
        z.riskScore >= 90
          ? 'critical'
          : z.riskLevel === 'high'
          ? 'high'
          : z.riskLevel === 'medium'
          ? 'medium'
          : z.riskLevel === 'low'
          ? 'low'
          : 'neutral';

      if (existing) {
        existing.zone = z;
        existing.riskLevel = riskLevel;
        existing.riskScore = z.riskScore;
        existing.activeCases = z.activeCasesCount;
        existing.dominantDisease = z.dominantDisease || existing.dominantDisease;
        existing.quarantineStatus = z.quarantineStatus;
        existing.ringVaccinationStatus = z.ringVaccinationStatus;
      } else {
        map.set(canonical, {
          districtName: canonical,
          centroid: { lat: 19.5, lng: 75.5 },
          zone: z,
          riskLevel,
          riskScore: z.riskScore,
          activeCases: z.activeCasesCount,
          dominantDisease: z.dominantDisease || 'Routine Surveillance',
          vaccinationCoverage: 0,
          quarantineStatus: z.quarantineStatus,
          ringVaccinationStatus: z.ringVaccinationStatus,
        });
      }
    });

    districtStats.forEach((s) => {
      const canonical = normalizeDistrictName(s.district);
      const existing = map.get(canonical);
      if (existing) {
        existing.stats = s;
        if (!existing.activeCases && s.active) {
          existing.activeCases = s.active;
        }
      }
    });

    vaccinationProgress.forEach((v) => {
      const canonical = normalizeDistrictName(v.district);
      const existing = map.get(canonical);
      if (existing) {
        existing.vaccine = v;
        existing.vaccinationCoverage = v.coveragePercent;
      }
    });

    return map;
  }, [riskZones, districtStats, vaccinationProgress]);

  const selectedDistrictData = useMemo(() => {
    if (!selectedDistrict) return null;
    const canonical = normalizeDistrictName(selectedDistrict);
    return districtLookup.get(canonical) || null;
  }, [selectedDistrict, districtLookup]);

  const handleSelectDistrict = useCallback(
    (name: string | null) => {
      setSelectedDistrict(name);
      if (onDistrictSelect) {
        onDistrictSelect(name);
      }
    },
    [onDistrictSelect]
  );

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [19.2, 76.0],
        zoom: 7,
        minZoom: 6,
        maxZoom: 14,
        zoomControl: false,
        attributionControl: false,
      });

      L.control
        .attribution({
          position: 'bottomright',
          prefix: false,
        })
        .addTo(map);

      mapInstanceRef.current = map;
      markersLayerGroupRef.current = L.layerGroup().addTo(map);
      clustersLayerGroupRef.current = L.layerGroup().addTo(map);
    }

    const map = mapInstanceRef.current;
    const tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    const tileAttribution =
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';

    const baseTileLayer = L.tileLayer(tileUrl, {
      attribution: tileAttribution,
      maxZoom: 18,
      subdomains: ['a', 'b', 'c'],
    }).addTo(map);

    return () => {
      map.removeLayer(baseTileLayer);
    };
  }, [resolvedTheme]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (geoJsonLayerRef.current) {
      map.removeLayer(geoJsonLayerRef.current);
      geoJsonLayerRef.current = null;
    }

    const geoLayer = L.geoJSON(maharashtraGeoData as any, {
      style: (feature: any) => {
        const rawName = feature.properties?.districtName || feature.properties?.dtname;
        const canonical = normalizeDistrictName(rawName);
        const data = districtLookup.get(canonical);
        const isHovered = hoveredDistrict === canonical;
        const isSelected = selectedDistrict === canonical;

        return getDistrictPolygonStyle(
          canonical,
          activeLayer,
          data,
          isHovered,
          isSelected,
          activeFilter
        );
      },
      onEachFeature: (feature: any, layer: L.Layer) => {
        const rawName = feature.properties?.districtName || feature.properties?.dtname;
        const canonical = normalizeDistrictName(rawName);
        const data = districtLookup.get(canonical);

        const localizedDistrict = localizeDistrictName(canonical, language);
        const localizedDisease = localizeCondition(data?.dominantDisease, language) || (language === 'mr' ? 'नियमित पाळत' : language === 'hi' ? 'नियमित निगरानी' : 'Routine');
        const badgeText = localizeRiskLevelBadge(data?.riskLevel || 'neutral', language).toUpperCase();

        const riskBadge =
          data?.riskLevel === 'critical'
            ? `<span style="background:#9333ea;color:#fff;padding:2px 8px;border-radius:6px;font-size:10px;font-weight:800;">${badgeText}</span>`
            : data?.riskLevel === 'high'
            ? `<span style="background:#ef4444;color:#fff;padding:2px 8px;border-radius:6px;font-size:10px;font-weight:800;">${badgeText}</span>`
            : data?.riskLevel === 'medium'
            ? `<span style="background:#f59e0b;color:#fff;padding:2px 8px;border-radius:6px;font-size:10px;font-weight:800;">${badgeText}</span>`
            : data?.riskLevel === 'low'
            ? `<span style="background:#10b981;color:#fff;padding:2px 8px;border-radius:6px;font-size:10px;font-weight:800;">${badgeText}</span>`
            : `<span style="background:#64748b;color:#fff;padding:2px 8px;border-radius:6px;font-size:10px;font-weight:800;">${badgeText}</span>`;

        const casesLabel = language === 'mr' ? 'सक्रिय केसेस:' : language === 'hi' ? 'सक्रिय मामले:' : 'Active Cases:';
        const diseaseLabel = language === 'mr' ? 'रोग:' : language === 'hi' ? 'रोग:' : 'Pathogen:';
        const vaccineLabel = language === 'mr' ? 'लसीकरण:' : language === 'hi' ? 'टीकाकरण:' : 'Vaccination:';
        const routineText = language === 'mr' ? 'नियमित' : language === 'hi' ? 'नियमित' : 'Routine';

        const tooltipHtml = `
          <div style="font-family:Inter,sans-serif;padding:6px 8px;min-width:160px;line-height:1.4;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;gap:8px;">
              <strong style="font-size:13px;color:#0f172a;">${localizedDistrict}</strong>
              ${riskBadge}
            </div>
            <div style="font-size:11px;color:#475569;">
              <div>• ${casesLabel} <strong style="color:#0f172a;">${data?.activeCases ?? 0}</strong></div>
              <div>• ${diseaseLabel} <strong style="color:#0f172a;">${localizedDisease}</strong></div>
              <div>• ${vaccineLabel} <strong style="color:#0f172a;">${data?.vaccinationCoverage ? `${data.vaccinationCoverage}%` : routineText}</strong></div>
            </div>
          </div>
        `;

        layer.bindTooltip(tooltipHtml, {
          sticky: true,
          direction: 'auto',
          className: 'pashu-leaflet-tooltip',
        });

        layer.on({
          mouseover: (e) => {
            setHoveredDistrict(canonical);
            const poly = e.target as L.Path;
            poly.setStyle({
              weight: 2.8,
              color: '#ffffff',
              fillOpacity: Math.min((poly.options.fillOpacity || 0.5) + 0.25, 0.95),
            });
            poly.bringToFront();
          },
          mouseout: () => {
            setHoveredDistrict(null);
            geoLayer.resetStyle(layer as any);
          },
          click: (e) => {
            L.DomEvent.stopPropagation(e);
            handleSelectDistrict(canonical);
            const bounds = (layer as any).getBounds();
            if (bounds && map) {
              map.fitBounds(bounds, { maxZoom: 9, padding: [30, 30] });
            }
          },
        });
      },
    });

    geoLayer.addTo(map);
    geoJsonLayerRef.current = geoLayer;

    if (!selectedDistrict) {
      map.fitBounds(geoLayer.getBounds(), { padding: [15, 15] });
    }
  }, [
    districtLookup,
    activeLayer,
    activeFilter,
    hoveredDistrict,
    selectedDistrict,
    handleSelectDistrict,
    language,
  ]);

  useEffect(() => {
    const group = clustersLayerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    if (!showContainmentRings) return;

    riskZones.forEach((z) => {
      if (z.containmentRadiusKm && z.containmentRadiusKm > 0 && z.latitude && z.longitude) {
        const circle = L.circle([z.latitude, z.longitude], {
          radius: z.containmentRadiusKm * 1000,
          color: '#ef4444',
          fillColor: '#ef4444',
          fillOpacity: 0.22,
          weight: 2,
          dashArray: '6, 6',
        });

        circle.bindPopup(`
          <div style="font-family:Inter,sans-serif;padding:6px;min-width:180px;">
            <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
              <span style="width:8px;height:8px;border-radius:50%;background:#ef4444;"></span>
              <strong style="font-size:12px;color:#991b1b;">Outbreak Containment Perimeter</strong>
            </div>
            <div style="font-size:11px;color:#334155;line-height:1.4;">
              <div><strong>District:</strong> ${z.district}</div>
              <div><strong>Radius:</strong> ${z.containmentRadiusKm} km</div>
              <div><strong>Protocol:</strong> ${z.ringVaccinationStatus}</div>
              <div><strong>Status:</strong> ${z.quarantineStatus}</div>
            </div>
          </div>
        `);

        group.addLayer(circle);
      }
    });

    outbreakClusters.forEach((c) => {
      const canonical = normalizeDistrictName(c.district);
      const meta =
        MAHARASHTRA_DISTRICTS_METADATA[canonical as keyof typeof MAHARASHTRA_DISTRICTS_METADATA];
      if (meta && c.containmentRadiusKm > 0) {
        const circle = L.circle([meta.lat, meta.lng], {
          radius: c.containmentRadiusKm * 1000,
          color: '#dc2626',
          fillColor: '#b91c1c',
          fillOpacity: 0.18,
          weight: 2,
          dashArray: '4, 4',
        });

        circle.bindPopup(`
          <div style="font-family:Inter,sans-serif;padding:6px;min-width:190px;">
            <strong style="color:#b91c1c;font-size:12px;">${c.clusterName}</strong>
            <div style="font-size:11px;color:#334155;margin-top:4px;">
              <div>Disease: <strong>${c.disease}</strong></div>
              <div>Radius: <strong>${c.containmentRadiusKm} km</strong></div>
              <div>Containment: <strong>${c.containmentStatus}</strong></div>
              <div>Transmission: <strong>${c.transmissionRate}</strong></div>
            </div>
          </div>
        `);

        group.addLayer(circle);
      }
    });
  }, [riskZones, outbreakClusters, showContainmentRings]);

  useEffect(() => {
    const group = markersLayerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    if (!showCaseMarkers || caseMarkers.length === 0) return;

    caseMarkers.forEach((m) => {
      if (!m.latitude || !m.longitude) return;

      const isCritical = m.priority === 'critical' || m.riskScore >= 80;
      const isUrgent = m.priority === 'urgent' || (m.riskScore >= 50 && m.riskScore < 80);

      const color = isCritical ? '#ef4444' : isUrgent ? '#f59e0b' : '#10b981';

      const markerHtml = `
        <div style="position:relative;width:14px;height:14px;display:flex;align-items:center;justify-content:center;">
          <div style="position:absolute;width:100%;height:100%;border-radius:50%;background:${color};opacity:0.4;"></div>
          <div style="position:relative;width:8px;height:8px;border-radius:50%;background:${color};border:1.5px solid #ffffff;box-shadow:0 1px 3px rgba(0,0,0,0.3);"></div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: markerHtml,
        className: 'pashu-case-marker-icon',
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });

      const marker = L.marker([m.latitude, m.longitude], { icon: customIcon });

      const popupHtml = `
        <div style="font-family:Inter,sans-serif;padding:6px;min-width:190px;line-height:1.4;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-weight:800;font-size:12px;color:#0f172a;">${m.caseNumber}</span>
            <span style="font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;background:${
              isCritical ? '#fee2e2;color:#991b1b' : '#fef3c7;color:#92400e'
            }">${m.priority.toUpperCase()}</span>
          </div>
          <div style="font-size:11px;color:#334155;margin-bottom:6px;">
            <div><strong>Animal:</strong> ${m.animalName} (${m.species})</div>
            <div><strong>Disease:</strong> ${m.disease}</div>
            <div><strong>Location:</strong> ${m.village}, ${m.district}</div>
            <div><strong>Reported:</strong> ${m.reportDate}</div>
            <div><strong>Status:</strong> ${m.status.toUpperCase()}</div>
          </div>
          <button
            type="button"
            id="btn-view-case-${m.caseNumber}"
            style="width:100%;padding:4px 8px;background:#0f172a;color:#ffffff;font-size:11px;font-weight:700;border-radius:6px;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:4px;"
          >
            <span>View Case in Oversight</span>
          </button>
        </div>
      `;

      marker.bindPopup(popupHtml);

      marker.on('popupopen', () => {
        const btn = document.getElementById(`btn-view-case-${m.caseNumber}`);
        if (btn) {
          btn.onclick = () => {
            navigate(`/officer/cases?search=${encodeURIComponent(m.caseNumber)}`);
          };
        }
      });

      group.addLayer(marker);
    });
  }, [caseMarkers, showCaseMarkers, navigate]);

  const handleResetView = () => {
    handleSelectDistrict(null);
    const map = mapInstanceRef.current;
    const geoLayer = geoJsonLayerRef.current;
    if (map && geoLayer) {
      map.fitBounds(geoLayer.getBounds(), { padding: [15, 15] });
    }
  };

  const toggleFullscreen = () => {
    if (!mapContainerRef.current) return;
    if (!isFullscreen) {
      if (mapContainerRef.current.requestFullscreen) {
        mapContainerRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div
      className={`relative w-full rounded-3xl overflow-hidden border border-slate-800 bg-slate-950 text-white shadow-2xl transition-all flex flex-col ${
        isFullscreen ? 'h-screen fixed inset-0 z-50 rounded-none' : 'h-[620px] sm:h-[680px]'
      }`}
    >
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-teal-500/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
            <Compass className="w-5 h-5 animate-spin" style={{ animationDuration: '10s' }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-base sm:text-lg text-white tracking-tight">
                {GIS_UI_STRINGS.mapTitle[language]}
              </h2>
              <span className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>{GIS_UI_STRINGS.liveGis[language]}</span>
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {GIS_UI_STRINGS.mapSubtitle[language]}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-2xl border border-slate-800 text-xs">
          <button
            type="button"
            onClick={() => onLayerChange('epidemic')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all ${
              activeLayer === 'epidemic'
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>{GIS_UI_STRINGS.layers.epidemic[language]}</span>
          </button>
          <button
            type="button"
            onClick={() => onLayerChange('vaccine')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all ${
              activeLayer === 'vaccine'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Syringe className="w-3.5 h-3.5" />
            <span>{GIS_UI_STRINGS.layers.vaccine[language]}</span>
          </button>
          <button
            type="button"
            onClick={() => onLayerChange('vector')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all ${
              activeLayer === 'vector'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Bug className="w-3.5 h-3.5" />
            <span>{GIS_UI_STRINGS.layers.vector[language]}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCaseMarkers(!showCaseMarkers)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              showCaseMarkers
                ? 'bg-teal-950/60 text-teal-300 border-teal-500/40'
                : 'bg-slate-900 text-slate-400 border-slate-800'
            }`}
            title="Toggle live case reports on the map"
          >
            <MapPin className="w-3.5 h-3.5 text-red-400" />
            <span>{GIS_UI_STRINGS.caseMarkersToggle[language](caseMarkers.length)}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowContainmentRings(!showContainmentRings)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              showContainmentRings
                ? 'bg-red-950/60 text-red-300 border-red-500/40'
                : 'bg-slate-900 text-slate-400 border-slate-800'
            }`}
            title="Toggle containment zones and ring vaccination perimeters"
          >
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            <span>{GIS_UI_STRINGS.perimetersToggle[language]}</span>
          </button>

          <button
            type="button"
            onClick={handleResetView}
            className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
            title={GIS_UI_STRINGS.resetView[language]}
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
            title={GIS_UI_STRINGS.toggleFullscreen[language]}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="relative flex-1 w-full h-full z-10 overflow-hidden">
        <div ref={mapContainerRef} className="w-full h-full" style={{ zIndex: 1 }} />

        <div className="absolute bottom-4 left-4 z-20 bg-slate-950/85 backdrop-blur-md p-3.5 rounded-2xl border border-slate-800 text-xs shadow-xl space-y-2 pointer-events-auto min-w-[200px] max-w-[250px]">
          <div className="font-extrabold uppercase tracking-wider text-[10px] text-slate-400 border-b border-slate-800/80 pb-1 flex items-center justify-between gap-3">
            <span>
              {activeLayer === 'epidemic'
                ? GIS_UI_STRINGS.layers.epidemic[language]
                : activeLayer === 'vaccine'
                ? GIS_UI_STRINGS.layers.vaccine[language]
                : GIS_UI_STRINGS.layers.vector[language]}
            </span>
            <span className="text-[9px] font-mono text-teal-400 shrink-0">{GIS_UI_STRINGS.choropleth[language]}</span>
          </div>

          {activeLayer === 'epidemic' ? (
            <div className="space-y-1.5 text-[11px]">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-purple-600 shadow-xs" />
                <span>{GIS_UI_STRINGS.legends.critical[language]}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-red-500 shadow-xs" />
                <span>{GIS_UI_STRINGS.legends.highRisk[language]}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-amber-500 shadow-xs" />
                <span>{GIS_UI_STRINGS.legends.underWatch[language]}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-emerald-500 shadow-xs" />
                <span>{GIS_UI_STRINGS.legends.normal[language]}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-slate-500 shadow-xs" />
                <span>{GIS_UI_STRINGS.legends.routine[language]}</span>
              </div>
            </div>
          ) : activeLayer === 'vaccine' ? (
            <div className="space-y-1.5 text-[11px]">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-emerald-600 shadow-xs" />
                <span>{GIS_UI_STRINGS.legends.vaccineHigh[language]}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-teal-500 shadow-xs" />
                <span>{GIS_UI_STRINGS.legends.vaccineAdequate[language]}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-amber-500 shadow-xs" />
                <span>{GIS_UI_STRINGS.legends.vaccineModerate[language]}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-red-600 shadow-xs" />
                <span>{GIS_UI_STRINGS.legends.vaccineGap[language]}</span>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5 text-[11px]">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-orange-600 shadow-xs" />
                <span>{GIS_UI_STRINGS.legends.vectorHigh[language]}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-amber-500 shadow-xs" />
                <span>{GIS_UI_STRINGS.legends.vectorModerate[language]}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-sky-600 shadow-xs" />
                <span>{GIS_UI_STRINGS.legends.vectorLow[language]}</span>
              </div>
            </div>
          )}

          {showCaseMarkers && (
            <div className="pt-2 border-t border-slate-800/80 flex items-center gap-2 text-[10px] text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 border border-white shrink-0" />
              <span>{GIS_UI_STRINGS.legends.reportMarker[language](caseMarkers.length)}</span>
            </div>
          )}
        </div>

        {selectedDistrictData && (
          <div className="absolute top-4 right-4 z-20 w-80 sm:w-96 bg-slate-950/95 backdrop-blur-xl p-4 sm:p-5 rounded-3xl border border-slate-700/80 text-white shadow-2xl space-y-4 max-h-[90%] overflow-y-auto pointer-events-auto">
            <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono text-teal-400 tracking-wider uppercase">
                  {GIS_UI_STRINGS.telemetry.districtTelemetry[language]}
                </span>
                <h3 className="text-xl font-extrabold text-white">
                  {localizeDistrictName(selectedDistrictData.districtName, language)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => handleSelectDistrict(null)}
                className="p-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-extrabold border ${
                  selectedDistrictData.riskLevel === 'critical'
                    ? 'bg-purple-950 text-purple-200 border-purple-500'
                    : selectedDistrictData.riskLevel === 'high'
                    ? 'bg-red-950 text-red-200 border-red-500'
                    : selectedDistrictData.riskLevel === 'medium'
                    ? 'bg-amber-950 text-amber-200 border-amber-500'
                    : 'bg-emerald-950 text-emerald-200 border-emerald-500'
                }`}
              >
                {selectedDistrictData.riskLevel === 'critical' && (
                  <ShieldAlert className="w-3.5 h-3.5" />
                )}
                {selectedDistrictData.riskLevel === 'high' && (
                  <ShieldAlert className="w-3.5 h-3.5" />
                )}
                {selectedDistrictData.riskLevel === 'medium' && (
                  <AlertTriangle className="w-3.5 h-3.5" />
                )}
                {selectedDistrictData.riskLevel === 'low' && (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                <span>
                  {localizeRiskLevelBadge(selectedDistrictData.riskLevel, language).toUpperCase()}
                </span>
              </span>

              <span className="text-slate-400 font-mono text-[11px]">
                {GIS_UI_STRINGS.telemetry.score[language]} <strong className="text-white">{selectedDistrictData.riskScore}</strong> / 100
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-2xl bg-slate-900 border border-slate-800 space-y-0.5">
                <span className="text-slate-400 text-[10px] uppercase font-bold block">
                  {GIS_UI_STRINGS.telemetry.activeCases[language]}
                </span>
                <span className="text-lg font-extrabold text-amber-400">
                  {selectedDistrictData.activeCases}
                </span>
              </div>
              <div className="p-2.5 rounded-2xl bg-slate-900 border border-slate-800 space-y-0.5">
                <span className="text-slate-400 text-[10px] uppercase font-bold block">
                  {GIS_UI_STRINGS.telemetry.vaccination[language]}
                </span>
                <span className="text-lg font-extrabold text-teal-400">
                  {selectedDistrictData.vaccinationCoverage > 0
                    ? `${selectedDistrictData.vaccinationCoverage}%`
                    : GIS_UI_STRINGS.telemetry.routine[language]}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs bg-slate-900/60 p-3 rounded-2xl border border-slate-800/80">
              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-medium">{GIS_UI_STRINGS.telemetry.dominantDisease[language]}</span>
                <span className="font-bold text-white bg-slate-800 px-2 py-0.5 rounded-lg border border-slate-700">
                  {localizeCondition(selectedDistrictData.dominantDisease, language)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-medium">{GIS_UI_STRINGS.telemetry.quarantineStatus[language]}</span>
                <span
                  className={`font-bold ${
                    selectedDistrictData.quarantineStatus === 'Active'
                      ? 'text-red-400'
                      : selectedDistrictData.quarantineStatus === 'Under Watch'
                      ? 'text-amber-400'
                      : 'text-emerald-400'
                  }`}
                >
                  {localizeQuarantineStatus(selectedDistrictData.quarantineStatus, language)}
                </span>
              </div>
              {selectedDistrictData.zone?.ringVaccinationStatus && (
                <div className="pt-1.5 border-t border-slate-800 text-[11px] text-slate-300">
                  <strong>{GIS_UI_STRINGS.telemetry.deployment[language]}</strong> {selectedDistrictData.zone.ringVaccinationStatus}
                </div>
              )}
            </div>

            {selectedDistrictData.zone?.hotspotVillages &&
              selectedDistrictData.zone.hotspotVillages.length > 0 && (
                <div className="space-y-1.5 text-xs">
                  <span className="text-slate-400 font-bold uppercase text-[10px] flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-red-400" />
                    <span>{GIS_UI_STRINGS.telemetry.hotspots[language]}</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedDistrictData.zone.hotspotVillages.map((v, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-[11px]"
                      >
                        {v}
                      </span>
                    ))}
                  </div>
                </div>
              )}

            <div className="pt-2 border-t border-slate-800/80 flex flex-col gap-2">
              <button
                type="button"
                onClick={() =>
                  navigate(
                    `/officer/risk-intelligence?district=${encodeURIComponent(
                      selectedDistrictData.districtName
                    )}`
                  )
                }
                className="w-full py-2 px-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                <span>{GIS_UI_STRINGS.telemetry.viewRiskIntel[language]}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      `/officer/cases?district=${encodeURIComponent(
                        selectedDistrictData.districtName
                      )}`
                    )
                  }
                  className="py-1.5 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <FileText className="w-3.5 h-3.5 text-teal-400" />
                  <span>{GIS_UI_STRINGS.telemetry.viewCases[language]}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/officer/advisories')}
                  className="py-1.5 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  <span>{GIS_UI_STRINGS.telemetry.advisories[language]}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="relative z-20 px-5 py-2.5 bg-slate-900/90 backdrop-blur-md border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
        <span className="flex items-center gap-2 font-mono text-[11px]">
          <Radio className="w-3.5 h-3.5 text-teal-400 animate-pulse" />
          <span>
            {GIS_UI_STRINGS.footer.layerPrefix[language]} {GIS_UI_STRINGS.layers[activeLayer][language].toUpperCase()} {GIS_UI_STRINGS.choropleth[language]} • GeoJSON: {GIS_UI_STRINGS.footer.districtsGeoJson[language]}
          </span>
        </span>
        <span className="text-[11px] text-slate-400">
          {GIS_UI_STRINGS.footer.boundaries[language]}
        </span>
      </div>
    </div>
  );
};
