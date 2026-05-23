# SQL Files Directory

This directory contains all SQL migration, seed, and utility files for the SharedSpace platform.

## 📋 Execution Order

For a fresh database setup, execute files in this order:

### 1. Core Database Setup
```sql
-- Execute in Supabase SQL Editor
1. supabase-migration.sql          -- Main database schema
```

### 2. Feature Migrations
```sql
2. document-verification-migration.sql  -- Document verification system
3. landlord-room-limit.sql             -- Landlord room posting limits
```

### 3. Seed Data (Optional - Choose One)
```sql
-- Option A: Corrected seed data (recommended)
4. supabase-seed-data-corrected.sql

-- Option B: Auto-generated seed data
4. supabase-seed-data-auto.sql

-- Option C: Original seed data
4. supabase-seed-data.sql
```

### 4. Fixes (If Needed)
```sql
-- Only run if you have existing users that need fixing
5. fix-existing-users.sql
```

### 5. Verification
```sql
-- Verify database setup
6. check-database-setup.sql
```

## 📁 File Descriptions

### Core Schema

#### `supabase-migration.sql`
**Purpose**: Main database schema creation  
**Contains**:
- All core tables (users, boarding_houses, rooms, bookings, reviews, etc.)
- Indexes for performance
- Row Level Security (RLS) policies
- Triggers and functions
- Initial permissions

**When to run**: First time setup or complete database reset

---

### Feature Migrations

#### `document-verification-migration.sql`
**Purpose**: Add document verification system  
**Contains**:
- `document_verifications` table
- Verification status fields for students and landlords
- RLS policies for document access
- Triggers for automatic verification updates

**When to run**: After main migration, before using admin document verification

**Dependencies**: Requires `supabase-migration.sql` to be executed first

---

#### `landlord-room-limit.sql`
**Purpose**: Enforce room posting limits for landlords  
**Contains**:
- Room limit constraints
- Verification-based room posting rules
- Triggers to enforce limits

**When to run**: After main migration

**Dependencies**: Requires `supabase-migration.sql` to be executed first

---

### Seed Data

#### `supabase-seed-data-corrected.sql` ⭐ Recommended
**Purpose**: Insert corrected sample data  
**Contains**:
- Sample users (students, landlords, parents, admin)
- Sample boarding houses and rooms
- Sample bookings and reviews
- Properly formatted and validated data

**When to run**: After all migrations, for development/testing

---

#### `supabase-seed-data-auto.sql`
**Purpose**: Auto-generated sample data  
**Contains**:
- Programmatically generated test data
- Large dataset for performance testing

**When to run**: For testing with larger datasets

---

#### `supabase-seed-data.sql`
**Purpose**: Original seed data  
**Contains**:
- Initial sample data
- May have some inconsistencies (use corrected version instead)

**When to run**: Legacy support only

---

### Utilities

#### `fix-existing-users.sql`
**Purpose**: Fix data issues in existing user accounts  
**Contains**:
- Data correction queries
- Missing field updates
- Relationship fixes

**When to run**: When you have existing users with data issues

**Warning**: Review and modify based on your specific data issues

---

#### `check-database-setup.sql`
**Purpose**: Verify database setup is correct  
**Contains**:
- Table existence checks
- Row count queries
- Constraint verification
- Index verification

**When to run**: After setup to verify everything is working

**Output**: Returns status of all tables and configurations

---

## 🚀 Quick Start Commands

### Fresh Installation
```bash
# In Supabase SQL Editor, execute in order:
1. supabase-migration.sql
2. document-verification-migration.sql
3. landlord-room-limit.sql
4. supabase-seed-data-corrected.sql (optional)
5. check-database-setup.sql (verify)
```

### Adding Document Verification to Existing Setup
```bash
# Execute only:
document-verification-migration.sql
```

### Fixing Existing Users
```bash
# Execute:
fix-existing-users.sql
```

## ⚠️ Important Notes

### Before Running Migrations
1. **Backup your database** if you have existing data
2. Review the SQL file contents
3. Ensure you're connected to the correct database
4. Check for any custom modifications needed

### RLS Policies
All migrations include Row Level Security policies. Make sure:
- Supabase Auth is properly configured
- User roles are correctly set
- Test with different user roles after setup

### Seed Data
Seed data files include:
- **Admin user**: admin@sharedspace.com / admin123
- **Test students**: student1@test.com, student2@test.com
- **Test landlords**: landlord1@test.com, landlord2@test.com
- **Test parents**: parent1@test.com, parent2@test.com

**Default password for all test accounts**: `password123`

### Foreign Key Constraints
The order of execution matters because of foreign key relationships:
```
users → student_profiles, landlord_profiles, parent_profiles
users → boarding_houses → rooms
users + rooms → bookings
bookings → reviews
```

## 🔍 Verification Queries

After running migrations, verify with these queries:

```sql
-- Check all tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';

-- Check user counts by role
SELECT role, COUNT(*) 
FROM users 
GROUP BY role;

-- Check RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';

-- Check indexes
SELECT tablename, indexname 
FROM pg_indexes 
WHERE schemaname = 'public';
```

## 📊 Database Statistics

After seeding, you should have approximately:
- **Users**: 10-20 (various roles)
- **Boarding Houses**: 5-10
- **Rooms**: 20-50
- **Bookings**: 10-30
- **Reviews**: 5-15

## 🐛 Troubleshooting

### "Table already exists" error
- You're running a migration on an existing database
- Either drop the table first or skip that migration

### "Foreign key constraint violation"
- You're running files out of order
- Execute `supabase-migration.sql` first

### "Permission denied"
- RLS policies are blocking access
- Check your user role and authentication

### "Function does not exist"
- Missing dependencies
- Run `supabase-migration.sql` first

## 📚 Related Documentation

- [Database Schema](../docs/DATABASE_SCHEMA.md) - Detailed schema documentation
- [Supabase Integration](../docs/SUPABASE_INTEGRATION.md) - Integration guide
- [Setup Guide](../docs/SETUP_GUIDE.md) - Complete setup instructions

## 🔄 Migration History

| Date | File | Description |
|------|------|-------------|
| Initial | supabase-migration.sql | Core database schema |
| v1.1 | document-verification-migration.sql | Document verification system |
| v1.2 | landlord-room-limit.sql | Room posting limits |
| v1.3 | fix-existing-users.sql | User data fixes |

## 📝 Contributing

When adding new SQL files:
1. Use descriptive filenames
2. Add comments explaining what the file does
3. Update this README with the new file
4. Test thoroughly before committing
5. Document any dependencies

---

**Last Updated**: May 23, 2026
