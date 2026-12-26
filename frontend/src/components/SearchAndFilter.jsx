import React, { useState } from 'react';
import {
  Search,
  X,
  SlidersHorizontal,
  Sparkles,
  RotateCcw,
  Building2,
  Award,
  Clock,
  GraduationCap,
  MapPin,
  Calendar,
  Languages,
  CheckCircle2,
  LayoutGrid,
  List,
} from 'lucide-react';

const SECTOR_CHIPS = [
  { label: 'All Sectors', value: 'All' },
  { label: 'Banking & Finance 🏦', value: 'Banking & Finance' },
  { label: 'Civil & Admin 🏛️', value: 'Civil & Administrative' },
  { label: 'Defence & Security 🛡️', value: 'Defence & Armed Forces' },
  { label: 'Railways 🚆', value: 'Railways' },
  { label: 'Science & Tech 🔬', value: 'Science & Research' },
  { label: 'Public Sector ⚙️', value: 'Public Sector & Engineering' },
  { label: 'Medical & Health 🏥', value: 'Medical & Healthcare' }
];

const QUICK_SEARCH_TAGS = [
  'RBI 🏦',
  'Banking 💼',
  'DRDO 🛡️',
  'Defence ⚔️',
  'Railways 🚆',
  'ISRO 🔬',
  'Every 6 Months 🔄',
  'Every 3 Months 🔄',
  'Annual Cycle 🔄',
  'UPSC CDS',
  'CSIR CASE 💎',
  'SSC CGL'
];

export default function SearchAndFilter({ 
  filters, 
  setFilters, 
  onReset, 
  totalResults = 0,
  viewMode = 'grid',
  setViewMode = () => {}
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSearchChange = (e) => {
    setFilters(prev => ({ ...prev, q: e.target.value }));
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value === 'All' ? undefined : value }));
  };

  const handleQuickTagClick = (tag) => {
    if (tag.includes('Every 6 Months')) {
      handleFilterChange('recurrence_cycle', filters.recurrence_cycle === 'Every 6 Months' ? 'All' : 'Every 6 Months');
      return;
    }
    if (tag.includes('Every 3 Months')) {
      handleFilterChange('recurrence_cycle', filters.recurrence_cycle === 'Every 3 Months' ? 'All' : 'Every 3 Months');
      return;
    }
    if (tag.includes('Annual')) {
      handleFilterChange('recurrence_cycle', filters.recurrence_cycle === 'Every Year' ? 'All' : 'Every Year');
      return;
    }
    // Clean emojis and tags
    const cleaned = tag.replace(/[\u{1F48E}\u{1F3E6}\u{1F4BC}\u{1F6E1}\u{2694}\u{1F686}\u{1F52C}\u{1F504}]|\uFE0F/gu, '').trim();
    if (filters.q && filters.q.toLowerCase() === cleaned.toLowerCase()) {
      setFilters(prev => ({ ...prev, q: '' }));
    } else {
      setFilters(prev => ({ ...prev, q: cleaned }));
    }
  };

  // Count active non-default filters
  const activeFilters = [];
  if (filters.q) activeFilters.push({ label: `"${filters.q}"`, key: 'q', clear: () => setFilters(p => ({ ...p, q: '' })) });
  if (filters.sector && filters.sector !== 'All') {
    activeFilters.push({ label: `🏢 ${filters.sector}`, key: 'sector', clear: () => handleFilterChange('sector', 'All') });
  }
  if (filters.recurrence_cycle && filters.recurrence_cycle !== 'All') {
    activeFilters.push({ label: `🔄 ${filters.recurrence_cycle}`, key: 'recurrence_cycle', clear: () => handleFilterChange('recurrence_cycle', 'All') });
  }
  if (filters.government_level && filters.government_level !== 'All') {
    activeFilters.push({ label: filters.government_level, key: 'government_level', clear: () => handleFilterChange('government_level', 'All') });
  }
  if (filters.category_tier && filters.category_tier !== 'All') {
    activeFilters.push({ label: filters.category_tier, key: 'category_tier', clear: () => handleFilterChange('category_tier', 'All') });
  }
  if (filters.education_level && filters.education_level !== 'All') {
    activeFilters.push({ label: filters.education_level, key: 'education_level', clear: () => handleFilterChange('education_level', 'All') });
  }
  if (filters.state && filters.state !== 'All') {
    activeFilters.push({ label: filters.state, key: 'state', clear: () => handleFilterChange('state', 'All') });
  }
  if (filters.status && filters.status !== 'All') {
    activeFilters.push({ label: filters.status, key: 'status', clear: () => handleFilterChange('status', 'All') });
  }
  if (filters.is_hidden_gem === true) {
    activeFilters.push({ label: '💎 Low-Visibility Gems', key: 'is_hidden_gem', clear: () => setFilters(p => ({ ...p, is_hidden_gem: undefined })) });
  }
  if (filters.deadline_within) {
    activeFilters.push({ label: `≤ ${filters.deadline_within} Days`, key: 'deadline_within', clear: () => handleFilterChange('deadline_within', 'All') });
  }
  if (filters.language && filters.language !== 'All') {
    activeFilters.push({ label: filters.language, key: 'language', clear: () => handleFilterChange('language', 'All') });
  }


  return (
    <div style={{ marginBottom: 'var(--space-3)' }} className="reveal-on-scroll">
      {/* Primary Search Container */}
      <div style={{
        backgroundColor: 'var(--surface-main)',
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-2)',
        boxShadow: 'var(--shadow-sm)'
      }}>
        {/* Search Bar Input Row */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap'
        }}>
          {/* Main Search Input */}
          <div style={{
            flex: '1 1 280px',
            minWidth: 0,
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            backgroundColor: 'var(--surface-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '4px 12px',
            minHeight: '44px',
            border: '1px solid var(--border-light)',
            transition: 'border-color 0.2s ease, box-shadow 0.2s ease'
          }}>
            <Search size={18} color="var(--cta)" style={{ flexShrink: 0 }} />
            <input 
              type="text"
              id="job-exam-search"
              aria-label="Search government jobs and competitive exams"
              value={filters.q || ''}
              onChange={handleSearchChange}
              placeholder="Search by job title, sector, or office (e.g. RBI, Banking, DRDO, Defence, Railways)..."
              style={{
                width: '100%',
                minWidth: 0,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--text)',
                fontSize: '0.9rem',
                fontFamily: 'var(--font-body)'
              }}
            />
            {filters.q && (
              <button 
                onClick={() => setFilters(prev => ({ ...prev, q: '' }))}
                className="btn-icon"
                style={{ width: 30, height: 30, border: 'none', cursor: 'pointer', flexShrink: 0 }}
                aria-label="Clear search input"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Action Buttons Group */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
            flexShrink: 0
          }}>
            {/* VIEW MODE TOGGLE (Grid / List) */}
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              backgroundColor: 'var(--surface-subtle)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-md)',
              padding: '2px',
              gap: '2px'
            }} role="group" aria-label="Layout view switcher">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  minHeight: '38px',
                  padding: '0 10px',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  backgroundColor: viewMode === 'grid' ? 'var(--cta)' : 'transparent',
                  color: viewMode === 'grid' ? '#FFFFFF' : 'var(--text)',
                  cursor: 'pointer',
                  fontWeight: viewMode === 'grid' ? 700 : 500,
                  fontSize: '0.78125rem',
                  transition: 'all 0.15s ease'
                }}
                title="Grid View (Default 3-Column Cards)"
                aria-pressed={viewMode === 'grid'}
              >
                <LayoutGrid size={15} />
                <span>Grid</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('list')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  minHeight: '38px',
                  padding: '0 10px',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  backgroundColor: viewMode === 'list' ? 'var(--cta)' : 'transparent',
                  color: viewMode === 'list' ? '#FFFFFF' : 'var(--text)',
                  cursor: 'pointer',
                  fontWeight: viewMode === 'list' ? 700 : 500,
                  fontSize: '0.78125rem',
                  transition: 'all 0.15s ease'
                }}
                title="List View (Horizontal Rows)"
                aria-pressed={viewMode === 'list'}
              >
                <List size={15} />
                <span>List</span>
              </button>
            </div>

            {/* Toggle All Filter Criteria Button */}
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className={`btn ${showAdvanced ? 'btn-cta' : 'btn-subtle'}`}
              style={{ 
                minHeight: 42, 
                padding: '0 14px', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '6px',
                fontWeight: 600,
                fontSize: '0.8125rem'
              }}
              aria-expanded={showAdvanced}
            >
              <SlidersHorizontal size={15} />
              <span>Filters</span>
              {activeFilters.length > 0 && (
                <span style={{
                  backgroundColor: showAdvanced ? '#FFFFFF' : 'var(--cta)',
                  color: showAdvanced ? 'var(--cta)' : '#FFFFFF',
                  borderRadius: 'var(--radius-full)',
                  padding: '1px 6px',
                  fontSize: '0.7rem',
                  fontWeight: 700
                }}>
                  {activeFilters.length}
                </span>
              )}
            </button>

            {/* Hidden Gems Quick Filter */}
            <button
              onClick={() => setFilters(prev => ({ ...prev, is_hidden_gem: prev.is_hidden_gem === true ? undefined : true }))}
              className={`btn ${filters.is_hidden_gem === true ? 'btn-cta' : 'btn-subtle'}`}
              style={{ 
                minHeight: 42, 
                padding: '0 12px',
                fontSize: '0.78125rem',
                fontWeight: 600,
                borderColor: filters.is_hidden_gem === true ? 'var(--cta)' : 'var(--color-warning-border)'
              }}
              title="Filter for high-value, lesser-known positions"
            >
              <Sparkles size={14} color={filters.is_hidden_gem === true ? '#FFFFFF' : '#D97706'} />
              <span>Hidden Gems 💎</span>
            </button>
          </div>
        </div>

        {/* Sector Quick Filter Chips (Horizontally Scrollable) */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginTop: '12px',
          paddingTop: '10px',
          borderTop: '1px solid var(--border-light)',
          fontSize: '0.78125rem',
          overflow: 'hidden'
        }}>
          <span style={{ color: 'var(--text)', opacity: 0.75, fontWeight: 700, flexShrink: 0, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Building2 size={13} color="var(--cta)" /> Sector:
          </span>
          <div className="chips-scroll-track" style={{ flex: 1 }}>
            {SECTOR_CHIPS.map(sec => {
              const isSelected = (!filters.sector && sec.value === 'All') || (filters.sector === sec.value);
              return (
                <button
                  key={sec.value}
                  type="button"
                  onClick={() => handleFilterChange('sector', sec.value)}
                  style={{
                    background: isSelected ? 'var(--cta)' : 'var(--surface-subtle)',
                    color: isSelected ? '#FFFFFF' : 'var(--text)',
                    border: `1px solid ${isSelected ? 'var(--cta)' : 'var(--border-light)'}`,
                    borderRadius: 'var(--radius-full)',
                    padding: '4px 11px',
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                    fontWeight: isSelected ? 700 : 500,
                    transition: 'all 0.15s ease',
                    flexShrink: 0
                  }}
                >
                  {sec.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Search Tag Suggestions (Horizontally Scrollable on Mobile) */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginTop: '8px',
          fontSize: '0.78125rem',
          overflow: 'hidden'
        }}>
          <span style={{ color: 'var(--text)', opacity: 0.65, fontWeight: 600, flexShrink: 0 }}>Office/Cadre:</span>
          <div className="chips-scroll-track" style={{ flex: 1 }}>
            {QUICK_SEARCH_TAGS.map(tag => {
              const cleaned = tag.replace(/[\u{1F48E}\u{1F3E6}\u{1F4BC}\u{1F6E1}\u{2694}\u{1F686}\u{1F52C}\u{1F504}]|\uFE0F/gu, '').trim();
              const isSelected = filters.q && filters.q.toLowerCase() === cleaned.toLowerCase();
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleQuickTagClick(tag)}
                  style={{
                    background: isSelected ? 'var(--cta)' : 'var(--surface-subtle)',
                    color: isSelected ? '#FFFFFF' : 'var(--text)',
                    border: `1px solid ${isSelected ? 'var(--cta)' : 'var(--border-light)'}`,
                    borderRadius: 'var(--radius-full)',
                    padding: '3px 10px',
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                    fontWeight: isSelected ? 600 : 500,
                    transition: 'all 0.15s ease',
                    flexShrink: 0
                  }}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Comprehensive Multi-Criteria Filters Panel */}
        {showAdvanced && (
          <div style={{
            marginTop: 'var(--space-2)',
            paddingTop: 'var(--space-2)',
            borderTop: '1px solid var(--border-light)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 'var(--space-2)',
            animation: 'fadeIn 0.2s ease-out'
          }}>
            {/* Criteria 0: Sector / Ministry Domain */}
            <div className="form-group">
              <label htmlFor="filter-sector-dropdown" className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Building2 size={14} color="var(--cta)" /> Sector / Ministry Domain
              </label>
              <select 
                id="filter-sector-dropdown"
                value={filters.sector || 'All'}
                onChange={(e) => handleFilterChange('sector', e.target.value)}
                className="form-select"
              >
                <option value="All">All Sectors & Domains</option>
                <option value="Banking & Finance">Banking & Finance (RBI, Public Sector Banks)</option>
                <option value="Civil & Administrative">Civil & Administrative (IAS, IPS, SSC, State PSC)</option>
                <option value="Defence & Armed Forces">Defence & Armed Forces (DRDO, CDS, AFCAT)</option>
                <option value="Railways">Railways (RRB NTPC, Technical Cadres)</option>
                <option value="Science & Research">Science & Research (ISRO, CSIR, NIELIT)</option>
                <option value="Public Sector & Engineering">Public Sector Undertakings & Engineering (PSU, BIS, BEL)</option>
                <option value="Medical & Healthcare">Medical & Healthcare (AIIMS, Health Cadres)</option>
              </select>
            </div>

            {/* Criteria 1: Government Level */}
            <div className="form-group">
              <label htmlFor="filter-gov-level" className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Building2 size={14} color="var(--cta)" /> Government Level
              </label>
              <select 
                id="filter-gov-level"
                value={filters.government_level || 'All'}
                onChange={(e) => handleFilterChange('government_level', e.target.value)}
                className="form-select"
              >
                <option value="All">All Government Levels</option>
                <option value="Central">Central Government</option>
                <option value="Autonomous Body">Autonomous Body / Institute</option>
                <option value="State">State Government</option>
                <option value="PSU">Public Sector Undertaking (PSU)</option>
              </select>
            </div>

            {/* Criteria 2: Cadre Category */}
            <div className="form-group">
              <label htmlFor="filter-category-tier" className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Award size={14} color="var(--cta)" /> Cadre Category
              </label>
              <select 
                id="filter-category-tier"
                value={filters.category_tier || 'All'}
                onChange={(e) => handleFilterChange('category_tier', e.target.value)}
                className="form-select"
              >
                <option value="All">All Groups (A, B, C)</option>
                <option value="Group A">Group A (Gazetted / Level 10+)</option>
                <option value="Group B">Group B (Level 6 to Level 8)</option>
                <option value="Group C">Group C (Technical/Clerical Level 2-5)</option>
              </select>
            </div>

            {/* Criteria 3: Minimum Educational Qualification */}
            <div className="form-group">
              <label htmlFor="filter-education" className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <GraduationCap size={14} color="var(--cta)" /> Min. Qualification
              </label>
              <select 
                id="filter-education"
                value={filters.education_level || 'All'}
                onChange={(e) => handleFilterChange('education_level', e.target.value)}
                className="form-select"
              >
                <option value="All">All Qualifications</option>
                <option value="Graduate">Graduate (Any Bachelor's Degree)</option>
                <option value="Postgraduate">Postgraduate / Master's / M.Tech</option>
                <option value="Diploma">Diploma / Polytechnic</option>
                <option value="12th Pass">12th Pass (Higher Secondary)</option>
                <option value="10th Pass">10th Pass (Matriculation)</option>
              </select>
            </div>

            {/* Criteria 4: Location / State */}
            <div className="form-group">
              <label htmlFor="filter-state" className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <MapPin size={14} color="var(--cta)" /> Location / State
              </label>
              <select 
                id="filter-state"
                value={filters.state || 'All'}
                onChange={(e) => handleFilterChange('state', e.target.value)}
                className="form-select"
              >
                <option value="All">All Locations</option>
                <option value="All India">All India</option>
                <option value="Pan-India">Pan-India</option>
                <option value="Delhi">Delhi-NCR</option>
                <option value="Uttar Pradesh">Uttar Pradesh</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Karnataka">Karnataka</option>
                <option value="Tamil Nadu">Tamil Nadu</option>
                <option value="West Bengal">West Bengal</option>
                <option value="Bihar">Bihar</option>
                <option value="Rajasthan">Rajasthan</option>
                <option value="Kerala">Kerala</option>
              </select>
            </div>

            {/* Criteria 5: Application Status */}
            <div className="form-group">
              <label htmlFor="filter-status" className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <CheckCircle2 size={14} color="var(--cta)" /> Application Status
              </label>
              <select 
                id="filter-status"
                value={filters.status || 'All'}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="form-select"
              >
                <option value="All">All Active Statuses</option>
                <option value="Applications Open">Applications Open</option>
                <option value="Deadline Approaching">Deadline Approaching</option>
                <option value="Exam Coming Soon">Exam Coming Soon</option>
                <option value="Opening Soon">Opening Soon</option>
              </select>
            </div>

            {/* Criteria 6: Application Urgency Window */}
            <div className="form-group">
              <label htmlFor="filter-deadline" className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Clock size={14} color="var(--cta)" /> Application Window
              </label>
              <select 
                id="filter-deadline"
                value={filters.deadline_within || 'All'}
                onChange={(e) => handleFilterChange('deadline_within', e.target.value === 'All' ? 'All' : parseInt(e.target.value, 10))}
                className="form-select"
              >
                <option value="All">All Active Deadlines</option>
                <option value="7">Closing within 7 Days ⏳</option>
                <option value="15">Closing within 15 Days</option>
                <option value="30">Closing within 30 Days</option>
                <option value="60">Closing within 60 Days</option>
              </select>
            </div>

            {/* Criteria 7: Language Accessibility */}
            <div className="form-group">
              <label htmlFor="filter-language" className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Languages size={14} color="var(--cta)" /> Language Accessibility
              </label>
              <select 
                id="filter-language"
                value={filters.language || 'All'}
                onChange={(e) => handleFilterChange('language', e.target.value)}
                className="form-select"
              >
                <option value="All">All Language Options</option>
                <option value="English/Hindi Accessible">English & Hindi Accessible (Primary)</option>
                <option value="Regional Language Required">Regional Language Required</option>
              </select>
            </div>

            {/* Criteria 8: Exam Recurrence Cycle */}
            <div className="form-group">
              <label htmlFor="filter-recurrence" className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <RotateCcw size={14} color="var(--cta)" /> Exam Cycle / Frequency
              </label>
              <select 
                id="filter-recurrence"
                value={filters.recurrence_cycle || 'All'}
                onChange={(e) => handleFilterChange('recurrence_cycle', e.target.value)}
                className="form-select"
              >
                <option value="All">All Cycles & Frequencies</option>
                <option value="Every 6 Months">Every 6 Months (Bi-Annual: CDS, NDA, NET, AFCAT)</option>
                <option value="Every 3 Months">Every 3 Months (Quarterly: BEL, DRDO Rolling)</option>
                <option value="Every Year">Every Year (Annual: UPSC, SSC, IBPS, GATE)</option>
                <option value="Periodic / Multi-Year">Periodic / Multi-Year Cadre Intakes</option>
              </select>
            </div>

            {/* Criteria 9: Sort Order */}

            <div className="form-group">
              <label htmlFor="filter-sort-by" className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Calendar size={14} color="var(--cta)" /> Sort Results By
              </label>
              <select 
                id="filter-sort-by"
                value={filters.sort_by || 'deadline'}
                onChange={(e) => setFilters(prev => ({ ...prev, sort_by: e.target.value }))}
                className="form-select"
              >
                <option value="deadline">Application Deadline (Urgent First)</option>
                <option value="vacancies">Number of Vacancies (Largest First)</option>
                <option value="exam_date">Upcoming Exam Date (Soonest First)</option>
                <option value="latest">Recently Announced</option>
              </select>
            </div>
          </div>
        )}

        {/* Active Criteria Chips & Results Summary Row */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          marginTop: 'var(--space-2)',
          paddingTop: 'var(--space-1)',
          borderTop: '1px solid var(--border-light)',
          fontSize: '0.8125rem'
        }}>
          {/* Active Filter Chips */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span style={{ color: 'var(--text)', opacity: 0.75 }}>
              Showing <strong style={{ color: 'var(--primary)' }}>{totalResults}</strong> verified opportunities
            </span>

            {activeFilters.map(filter => (
              <span
                key={filter.key}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  backgroundColor: 'var(--color-info-bg)',
                  color: 'var(--color-info-text)',
                  border: '1px solid var(--color-info-border)',
                  borderRadius: 'var(--radius-full)',
                  padding: '2px 8px',
                  fontSize: '0.72rem',
                  fontWeight: 600
                }}
              >
                {filter.label}
                <button
                  type="button"
                  onClick={filter.clear}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    color: 'inherit',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                  aria-label={`Remove filter ${filter.label}`}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>

          {/* Reset All Filters Button */}
          {activeFilters.length > 0 && (
            <button 
              type="button"
              onClick={onReset}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--color-error)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.78125rem',
                fontWeight: 600,
                padding: '4px 8px'
              }}
            >
              <RotateCcw size={13} />
              Reset All Filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
