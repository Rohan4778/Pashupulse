-- PashuPulse Database Migration V1__initial_schema.sql
-- Normalized PostgreSQL + PostGIS Schema

-- Enable PostGIS extension for geospatial operations
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS & PROFILES
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(150) NOT NULL,
    mobile VARCHAR(15) UNIQUE NOT NULL,
    email VARCHAR(150) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL,
    preferred_language VARCHAR(10) DEFAULT 'en',
    village_pincode VARCHAR(100),
    livestock_count VARCHAR(100),
    vet_reg_no VARCHAR(60),
    district_assigned VARCHAR(100),
    department VARCHAR(100),
    jurisdiction VARCHAR(150),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_mobile ON users(mobile);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- 2. FARMS
CREATE TABLE IF NOT EXISTS farms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    farm_name VARCHAR(150) NOT NULL,
    latitude NUMERIC(9,6) NOT NULL,
    longitude NUMERIC(9,6) NOT NULL,
    location GEOMETRY(Point, 4326),
    village VARCHAR(100) NOT NULL,
    taluka VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    biosecurity_score INT DEFAULT 75,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_farms_farmer ON farms(farmer_id);

-- 3. ANIMALS
CREATE TABLE IF NOT EXISTS animals (
    id VARCHAR(50) PRIMARY KEY,
    owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
    farm_id UUID REFERENCES farms(id) ON DELETE SET NULL,
    name VARCHAR(100) NOT NULL,
    species VARCHAR(30) NOT NULL,
    animal_category VARCHAR(50),
    custom_animal_name VARCHAR(100),
    breed VARCHAR(100) NOT NULL,
    gender VARCHAR(10) NOT NULL,
    age_text VARCHAR(50) NOT NULL,
    tag_id VARCHAR(50) UNIQUE,
    photo_url VARCHAR(500) NOT NULL,
    village VARCHAR(100) NOT NULL,
    owner_name VARCHAR(150) NOT NULL,
    owner_mobile VARCHAR(15) NOT NULL,
    health_status VARCHAR(30) NOT NULL DEFAULT 'healthy',
    registered_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_animals_tag ON animals(tag_id);
CREATE INDEX IF NOT EXISTS idx_animals_owner ON animals(owner_id);

-- 4. PASSPORT TIMELINES
CREATE TABLE IF NOT EXISTS passport_timelines (
    id VARCHAR(50) PRIMARY KEY,
    animal_id VARCHAR(50) NOT NULL REFERENCES animals(id) ON DELETE CASCADE,
    event_date DATE NOT NULL,
    title VARCHAR(150) NOT NULL,
    event_type VARCHAR(30) NOT NULL,
    description TEXT NOT NULL,
    actor VARCHAR(150) NOT NULL,
    status_badge VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. DISEASE REPORTS
CREATE TABLE IF NOT EXISTS disease_reports (
    id VARCHAR(50) PRIMARY KEY,
    case_number VARCHAR(30) UNIQUE NOT NULL,
    animal_id VARCHAR(50) NOT NULL REFERENCES animals(id) ON DELETE CASCADE,
    farmer_id UUID REFERENCES users(id),
    symptoms_text TEXT NOT NULL,
    description TEXT NOT NULL,
    latitude NUMERIC(9,6),
    longitude NUMERIC(9,6),
    voice_note_duration VARCHAR(20),
    report_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status VARCHAR(30) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. SURVEILLANCE CASES
CREATE TABLE IF NOT EXISTS surveillance_cases (
    id VARCHAR(50) PRIMARY KEY,
    case_number VARCHAR(30) UNIQUE NOT NULL,
    animal_id VARCHAR(50) NOT NULL REFERENCES animals(id),
    assigned_vet_id UUID REFERENCES users(id),
    assigned_vet_name VARCHAR(150),
    farmer_name VARCHAR(150) NOT NULL,
    farmer_mobile VARCHAR(15) NOT NULL,
    village VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'pending',
    priority VARCHAR(20) NOT NULL DEFAULT 'routine',
    description TEXT NOT NULL,
    clinical_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. CLINICAL EXAMINATIONS
CREATE TABLE IF NOT EXISTS clinical_examinations (
    id VARCHAR(50) PRIMARY KEY,
    case_id VARCHAR(50) NOT NULL REFERENCES surveillance_cases(id) ON DELETE CASCADE,
    animal_id VARCHAR(50) NOT NULL REFERENCES animals(id),
    temperature VARCHAR(30) NOT NULL,
    weight VARCHAR(30) NOT NULL,
    respiratory_condition VARCHAR(100) NOT NULL,
    mucous_membrane VARCHAR(100) NOT NULL,
    rumen_motility VARCHAR(100),
    physical_observations TEXT NOT NULL,
    clinical_diagnosis VARCHAR(250) NOT NULL,
    vet_name VARCHAR(150) NOT NULL,
    examination_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. TREATMENTS
CREATE TABLE IF NOT EXISTS treatments (
    id VARCHAR(50) PRIMARY KEY,
    case_id VARCHAR(50) NOT NULL REFERENCES surveillance_cases(id) ON DELETE CASCADE,
    animal_id VARCHAR(50) NOT NULL REFERENCES animals(id),
    medicine_name VARCHAR(150) NOT NULL,
    dosage VARCHAR(50) NOT NULL,
    duration VARCHAR(50) NOT NULL,
    frequency VARCHAR(50) NOT NULL,
    instructions TEXT NOT NULL,
    follow_up_date DATE,
    vet_name VARCHAR(150) NOT NULL,
    treatment_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. LAB SAMPLES
CREATE TABLE IF NOT EXISTS lab_samples (
    id VARCHAR(50) PRIMARY KEY,
    case_id VARCHAR(50) NOT NULL REFERENCES surveillance_cases(id) ON DELETE CASCADE,
    animal_id VARCHAR(50) NOT NULL REFERENCES animals(id),
    sample_type VARCHAR(50) NOT NULL,
    collection_date VARCHAR(50) NOT NULL,
    collected_by VARCHAR(150) NOT NULL,
    storage_temp VARCHAR(50) NOT NULL,
    destination_lab VARCHAR(150) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'collected',
    notes TEXT,
    qr_code_url VARCHAR(500),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. VACCINATIONS
CREATE TABLE IF NOT EXISTS vaccination_records (
    id VARCHAR(50) PRIMARY KEY,
    animal_id VARCHAR(50) NOT NULL REFERENCES animals(id) ON DELETE CASCADE,
    vaccine_name VARCHAR(100) NOT NULL,
    disease_target VARCHAR(100) NOT NULL,
    due_date DATE NOT NULL,
    completed_date DATE,
    status VARCHAR(20) NOT NULL DEFAULT 'upcoming',
    batch_number VARCHAR(50),
    dispensary_name VARCHAR(150),
    assigned_vet VARCHAR(150) NOT NULL,
    district VARCHAR(100) NOT NULL DEFAULT 'Satara',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. ADVISORIES
CREATE TABLE IF NOT EXISTS advisories (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    category VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL DEFAULT 'normal',
    district VARCHAR(100) NOT NULL DEFAULT 'All Districts',
    summary TEXT NOT NULL,
    guidance_json TEXT NOT NULL,
    action_tips_json TEXT NOT NULL,
    source VARCHAR(150) NOT NULL,
    active BOOLEAN DEFAULT TRUE,
    publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

