# SharedSpace Documentation Index

Welcome to the SharedSpace platform documentation. This index will help you find the information you need.

## 📚 Table of Contents

### Getting Started
- **[QUICK_START.md](./QUICK_START.md)** - Quick start guide to get the project running
- **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** - Detailed setup instructions
- **[README.md](../README.md)** - Main project README (in root folder)

### Architecture & Structure
- **[STRUCTURE.md](./STRUCTURE.md)** - Project structure and organization
- **[DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)** - Complete database schema documentation
- **[SUPABASE_INTEGRATION.md](./SUPABASE_INTEGRATION.md)** - Supabase integration guide

### Features Documentation
- **[DOCUMENT_VERIFICATION_FEATURE.md](./DOCUMENT_VERIFICATION_FEATURE.md)** - Admin document verification system
- **[ADMIN_DASHBOARD_UPDATES.md](./ADMIN_DASHBOARD_UPDATES.md)** - Admin dashboard redesign details
- **[EMAIL_VERIFICATION_FLOW.md](./EMAIL_VERIFICATION_FLOW.md)** - Email verification implementation
- **[LANDLORD_VERIFICATION_FEATURE.md](./LANDLORD_VERIFICATION_FEATURE.md)** - Landlord verification process
- **[PARENT_INVITATION_SETUP.md](./PARENT_INVITATION_SETUP.md)** - Parent invitation system

### Troubleshooting & Fixes
- **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** - Common issues and solutions
- **[LOGIN_FIX.md](./LOGIN_FIX.md)** - Login-related fixes
- **[QUICK_FIX.md](./QUICK_FIX.md)** - Quick fixes for common problems

### Other
- **[flowsystesm.md](./flowsystesm.md)** - System flow documentation

## 🗄️ SQL Files

All SQL migration and seed files are located in the `../sql/` folder:

### Core Database
- **supabase-migration.sql** - Main database schema migration
- **supabase-seed-data.sql** - Initial seed data
- **supabase-seed-data-corrected.sql** - Corrected seed data
- **supabase-seed-data-auto.sql** - Auto-generated seed data

### Feature Migrations
- **document-verification-migration.sql** - Document verification system
- **landlord-room-limit.sql** - Landlord room posting limits

### Utilities
- **check-database-setup.sql** - Database setup verification
- **fix-existing-users.sql** - User data fixes

## 📖 Documentation by Role

### For Developers
1. Start with [QUICK_START.md](./QUICK_START.md)
2. Review [STRUCTURE.md](./STRUCTURE.md)
3. Check [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)
4. Read [SUPABASE_INTEGRATION.md](./SUPABASE_INTEGRATION.md)

### For Admins
1. [ADMIN_DASHBOARD_UPDATES.md](./ADMIN_DASHBOARD_UPDATES.md) - Dashboard overview
2. [DOCUMENT_VERIFICATION_FEATURE.md](./DOCUMENT_VERIFICATION_FEATURE.md) - Document verification
3. [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - Common issues

### For Feature Implementation
1. [EMAIL_VERIFICATION_FLOW.md](./EMAIL_VERIFICATION_FLOW.md) - Email verification
2. [LANDLORD_VERIFICATION_FEATURE.md](./LANDLORD_VERIFICATION_FEATURE.md) - Landlord verification
3. [PARENT_INVITATION_SETUP.md](./PARENT_INVITATION_SETUP.md) - Parent invitations
4. [DOCUMENT_VERIFICATION_FEATURE.md](./DOCUMENT_VERIFICATION_FEATURE.md) - Document verification

## 🔍 Quick Reference

### Database Setup
```bash
# 1. Run main migration
Execute: sql/supabase-migration.sql

# 2. Run feature migrations
Execute: sql/document-verification-migration.sql
Execute: sql/landlord-room-limit.sql

# 3. Seed data (optional)
Execute: sql/supabase-seed-data-corrected.sql
```

### Common Routes
- `/` - Home page
- `/login` - Login page
- `/register/student` - Student registration
- `/register/landlord` - Landlord registration
- `/register/parent` - Parent registration
- `/dashboard/admin` - Admin dashboard
- `/dashboard/admin/documents` - Document verification
- `/dashboard/student` - Student dashboard
- `/dashboard/landlord` - Landlord dashboard
- `/dashboard/parent` - Parent dashboard

### Key Features
- ✅ Email verification
- ✅ Document verification (students & landlords)
- ✅ Parent-student linking
- ✅ Review system with moderation
- ✅ Booking management
- ✅ Move-in verification
- ✅ Reward system

## 📝 Contributing

When adding new documentation:
1. Create the `.md` file in the `docs/` folder
2. Add an entry to this INDEX.md
3. Use clear, descriptive filenames
4. Include a table of contents for long documents
5. Add code examples where applicable

## 🆘 Need Help?

1. Check [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) first
2. Review relevant feature documentation
3. Check SQL files for database issues
4. Review Supabase logs for backend errors

## 📅 Last Updated

This index was last updated: May 23, 2026

---

**Note**: All SQL files have been moved to the `sql/` folder for better organization.
