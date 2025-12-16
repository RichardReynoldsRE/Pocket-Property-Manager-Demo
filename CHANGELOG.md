# Changelog

All notable changes to Pocket Property Manager will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.19] - 2025-12-15

### Added

#### Move-In/Move-Out Checklist Tool (23 files)
- Complete step-by-step wizard for documenting property condition at tenant transitions
- Dynamic room generation based on unit configuration (bedrooms/bathrooms)
- Per-item condition ratings: Excellent, Good, Fair, Poor, N/A
- Photo documentation for each inspection item with upload support
- Side-by-side move-in vs move-out comparison for damage assessment
- Suggested deductions calculator based on condition degradation
- Digital signature capture with canvas-based drawing (touch & mouse support)
- Meter readings tracking (electric, gas, water)
- Edit mode with change tracking and automatic signature invalidation
- Print-ready professional output
- Full CRUD operations: create, view, edit, delete inspections

#### Property & Unit Inspection Tool (19 files)
- **Seasonal Property Inspections (Quarterly)**
  - 5 sections with 35 items covering roof/exterior, doors/windows, grounds/parking, common areas, building systems
  - Season selection (Spring, Summer, Fall, Winter) with completion tracking
  - Inspector signature with digital capture
  - Action Needed / OK status per item with notes and photos
- **Annual Unit Inspections**
  - 5 sections with 26 items for preventive maintenance
  - Covers safety, plumbing, HVAC, appliances, general condition
  - Both inspector and tenant digital signatures
  - Needs Attention / OK status per item
- Schedule tracking showing overdue and upcoming inspections
- Print generation matching professional inspection templates
- Edit history tracking with tenant re-signature requirements

#### Financial Calculators
- **Mortgage Calculator**: Monthly payment calculations, full amortization schedule, total interest over loan life
- **Rent Increase Calculator**: Percentage increase calculations, market rate comparison tools
- **1031 Exchange Estimator**: Tax deferral benefit calculations for like-kind property exchanges
- **Rehab ROI Calculator**: Renovation investment analysis with ARV projections and ROI calculations

#### Maine Legal Document Templates
- **7-Day Notice to Quit**: Nonpayment of rent notice per Maine law
- **Late Rent Notice**: Formal late payment notification with late fee calculations
- **Notice of Non-Renewal**: Lease non-renewal notice with proper notice period
- **Rent Increase Notice**: 45-day advance notice requirement per Maine law
- **Security Deposit Itemization**: Itemized deduction statement with 30-day deadline tracking

#### Quick Reference Guides
- **Renters Rights (Maine)**: Comprehensive guide to Maine landlord-tenant laws and tenant protections
- **Landlord Tax Deductions**: Common tax deductions available for rental property owners
- **Lease Terms Glossary**: Definitions of common lease and rental terminology

#### Infrastructure
- Added `updateUnit()` function to AppContext for saving unit inspections
- Enhanced `updateProperty()` for property-level inspection storage
- Added HTML inspection templates in `src/assets/docs/`
- New `DepositDeductionForm` component for tenant move-out workflow
- Enhanced report generators with inspection data support

### Changed
- ToolsHub completely reorganized with all tools now enabled
- Tools categorized into Calculators, Document Templates, and Quick References

---

## [1.1.5] - 2025-12-13

### Added
- Theme system with light/dark mode support
- Tools Hub foundation with category organization
- Comprehensive sample/demo data for testing
- Investment Proforma Calculator

### Changed
- Improved navigation and UI consistency

---

## [1.1.0] - 2025-12-10

### Added
- Property management dashboard
- Tenant tracking with lease management
- Payment recording and tracking
- Repair/maintenance logging
- Basic reporting functionality

### Changed
- Initial beta release structure

---

## [1.0.0] - 2025-12-01

### Added
- Initial release
- Core property and tenant management
- Basic CRUD operations
- Local storage persistence
