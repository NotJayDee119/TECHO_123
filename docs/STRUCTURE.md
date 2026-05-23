# Frontend Project Structure

## Pages Organization

The pages have been reorganized into a clean, role-based folder structure:

### 📁 `src/pages/`

#### 🔐 `auth/` - Authentication Pages
- `Login.tsx` - User login
- `RegisterParent.tsx` - Parent registration
- `RegisterStudent.tsx` - Student registration
- `RegisterLandlord.tsx` - Landlord registration
- `index.ts` - Exports all auth pages

#### 👤 `common/` - Shared Pages (All Users)
- `Home.tsx` - Landing page
- `About.tsx` - About page
- `Contact.tsx` - Contact page
- `Profile.tsx` - User profile
- `RoomDetail.tsx` - Room details
- `BookingConfirmation.tsx` - Booking confirmation
- `MoveInConfirmation.tsx` - Move-in confirmation
- `SubmitReview.tsx` - Submit review
- `ReviewSuccess.tsx` - Review success
- `HostAccess.tsx` - Host access
- `VerifyHostId.tsx` - Host ID verification
- `index.ts` - Exports all common pages

#### 🎓 `student/` - Student-Specific Pages
- `StudentDashboard.tsx` - Student dashboard
- `LinkStudent.tsx` - Link student to parent
- `VerifyId.tsx` - Student ID verification
- `index.ts` - Exports all student pages

#### 👨‍👩‍👧 `parent/` - Parent-Specific Pages
- `ParentDashboard.tsx` - Parent dashboard
- `index.ts` - Exports all parent pages

#### 🏠 `landlord/` - Landlord-Specific Pages
- `LandlordDashboard.tsx` - Landlord dashboard
- `LandlordPropertiesPage.tsx` - Properties management
- `LandlordActiveTenantsPage.tsx` - Active tenants
- `LandlordPendingPage.tsx` - Pending bookings
- `LandlordReviewsPage.tsx` - Reviews management
- `index.ts` - Exports all landlord pages

#### 🛡️ `admin/` - Admin-Specific Pages
- `AdminDashboard.tsx` - Admin dashboard
- `index.ts` - Exports all admin pages

#### 📄 `index.ts` - Main Export File
Exports all pages from subfolders with clear categorization

## Benefits of This Structure

✅ **Clear Separation** - Each user role has its own folder
✅ **Easy Navigation** - Find pages quickly by role
✅ **Scalability** - Easy to add new pages per role
✅ **Maintainability** - Changes to one role don't affect others
✅ **Clean Imports** - Use organized imports from subfolders

## Import Examples

```typescript
// Import from main index (recommended)
import { Login, RegisterStudent } from './pages';

// Import from specific role folder
import { LandlordDashboard } from './pages/landlord';
import { StudentDashboard } from './pages/student';
import { AdminDashboard } from './pages/admin';

// Import from common pages
import { Home, About, Profile } from './pages/common';
```

## Migration Notes

All import paths have been updated:
- ✅ App.tsx updated with new paths
- ✅ All page files updated with correct relative imports (../../context, ../../utils)
- ✅ Index files created for each subfolder
- ✅ Main pages/index.ts updated with organized exports
