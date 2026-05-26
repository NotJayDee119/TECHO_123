# 🧪 Testing Guide - New Features

## Quick Start Testing

### **Prerequisites:**
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open browser to http://localhost:5173
```

---

## 🏠 **1. Property Management Testing**

### **Test Adding a Property:**

1. **Login as Landlord**
   - Go to `/login`
   - Use landlord credentials
   - Navigate to Dashboard

2. **Add Property**
   - Click "Properties" from dashboard
   - Click "Add Property" button
   - Fill in form:
     - Name: "Test Boarding House"
     - Address: "123 Test Street"
     - City: "Manila"
     - Description: "A test property"
   - Add amenities: Click "WiFi", "Air Conditioning"
   - Add custom amenity: Type "Parking" and click "Add"
   - Add photo URL: `https://images.unsplash.com/photo-1560448204-e02f11c3d0e2`
   - Click "Create Property"

3. **Verify**
   - ✅ Should redirect to properties page
   - ✅ New property should appear in grid
   - ✅ Property card should show 0 rooms

### **Test Adding a Room:**

1. **From Properties Page**
   - Click "Add Room" button (top right)
   - OR click "Add Room" on a property card

2. **Fill Room Form**
   - Select property from dropdown
   - Room Number: "101"
   - Room Type: "Single"
   - Capacity: 1
   - Price: 5000
   - Description: "Cozy single room"
   - Add amenities: "Private Bathroom", "Air Conditioning"
   - Add photo URL: `https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af`
   - Click "Create Room"

3. **Verify**
   - ✅ Should redirect to properties page
   - ✅ Property card should now show "1 room"
   - ✅ Room should be available for search

---

## 🔍 **2. Search & Filtering Testing**

### **Test Basic Search:**

1. **Access Search**
   - Click search icon in header
   - OR go to `/search`

2. **Search by Location**
   - Enter "Manila" in search bar
   - Click "Search"
   - ✅ Should show only Manila properties

3. **Search by Name**
   - Enter property name
   - ✅ Should filter results

### **Test Filters:**

1. **Open Filters Panel**
   - Click "Filters" button
   - ✅ Panel should expand

2. **Test Location Filter**
   - Select city from dropdown
   - ✅ Results should update

3. **Test Price Range**
   - Min Price: 3000
   - Max Price: 7000
   - ✅ Should show only rooms in range

4. **Test Room Type**
   - Select "Single"
   - ✅ Should show only single rooms

5. **Test Capacity**
   - Enter "2"
   - ✅ Should show rooms with capacity ≥ 2

6. **Test Amenities**
   - Click "WiFi" and "Air Conditioning"
   - ✅ Should show only rooms with both

7. **Clear Filters**
   - Click "Clear all"
   - ✅ All filters should reset
   - ✅ All results should show

### **Test Empty State:**

1. **Set Impossible Filters**
   - Min Price: 50000
   - Max Price: 60000
   - ✅ Should show "No rooms found" message
   - ✅ Should show "Clear Filters" button

---

## 🔔 **3. Notification System Testing**

### **Test Notification Display:**

1. **Login as Any User**
   - ✅ Bell icon should appear in header

2. **Check Unread Count**
   - ✅ Red badge should show unread count
   - ✅ Badge should show "9+" if more than 9

3. **Open Notifications**
   - Click bell icon
   - ✅ Dropdown should open
   - ✅ Should show notifications list
   - ✅ Unread notifications should have blue background
   - ✅ Blue dot should appear on unread items

4. **Test Time Formatting**
   - ✅ Recent: "Just now"
   - ✅ Minutes: "5m ago"
   - ✅ Hours: "2h ago"
   - ✅ Days: "3d ago"
   - ✅ Older: Date format

### **Test Notification Actions:**

1. **Mark as Read**
   - Click on a notification
   - ✅ Should navigate to related page
   - ✅ Notification should be marked read
   - ✅ Blue background should disappear
   - ✅ Unread count should decrease

2. **Mark All Read**
   - Click "Mark all read"
   - ✅ All notifications should be marked read
   - ✅ Badge should disappear
   - ✅ Blue backgrounds should disappear

3. **Close Dropdown**
   - Click outside dropdown
   - ✅ Should close automatically

### **Test Notification Types:**

Create test notifications for each type:
- 🏠 Booking confirmed
- 📅 Move-in reminder
- ⭐ Review invitation
- ✅ Review published
- 🎁 Reward released
- ⚠️ Flag notification

---

## 👤 **4. Profile Management Testing**

### **Test Profile View:**

1. **Access Profile**
   - Click user menu in header
   - Click "Profile"
   - ✅ Should show profile page

2. **Verify Information**
   - ✅ Name should be displayed
   - ✅ Email should be displayed
   - ✅ Role should be displayed
   - ✅ Verification status should be shown

### **Test Profile Edit:**

1. **Access Edit Page**
   - Click "Edit Profile" button
   - OR go to `/profile/edit`
   - ✅ Should show edit form

2. **Edit Information**
   - Change first name
   - Change last name
   - Change phone number
   - ✅ Email should be read-only
   - ✅ Role should be read-only

3. **Test Validation**
   - Clear first name
   - Try to save
   - ✅ Should show error message

4. **Save Changes**
   - Fill in valid data
   - Click "Save Changes"
   - ✅ Should show success message
   - ✅ Should redirect to profile page
   - ✅ Changes should be visible

5. **Cancel Edit**
   - Click "Cancel"
   - ✅ Should redirect without saving
   - ✅ Changes should not be saved

---

## 📊 **5. Admin Statistics Testing**

### **Test Statistics Page:**

1. **Login as Admin**
   - Use admin credentials
   - Go to Admin Dashboard

2. **Access Statistics**
   - Click "Platform Statistics" card
   - OR go to `/dashboard/admin/statistics`
   - ✅ Should show statistics page

3. **Verify User Statistics**
   - ✅ Total users count
   - ✅ Students count with verified count
   - ✅ Landlords count with verified count
   - ✅ Parents count

4. **Verify Property Statistics**
   - ✅ Total properties
   - ✅ Total rooms
   - ✅ Available rooms
   - ✅ Occupancy rate percentage

5. **Verify Booking Statistics**
   - ✅ Total bookings
   - ✅ Active bookings
   - ✅ Completed bookings
   - ✅ Pending bookings

6. **Verify Review Statistics**
   - ✅ Total reviews
   - ✅ Published reviews
   - ✅ Pending reviews
   - ✅ Average rating

7. **Verify Financial Overview**
   - ✅ Total revenue in PHP
   - ✅ Total rewards paid
   - ✅ Net revenue calculation

8. **Test Quick Actions**
   - Click "Document Verification"
   - ✅ Should navigate to documents page
   - Go back, click "Manage Students"
   - ✅ Should navigate to students page
   - Go back, click "Manage Landlords"
   - ✅ Should navigate to landlords page

---

## 🎨 **6. UI/UX Testing**

### **Test Responsive Design:**

1. **Desktop (1920x1080)**
   - ✅ All elements should be properly spaced
   - ✅ Grid layouts should show 3-4 columns

2. **Tablet (768x1024)**
   - ✅ Grid should show 2 columns
   - ✅ Navigation should be accessible

3. **Mobile (375x667)**
   - ✅ Grid should show 1 column
   - ✅ Mobile menu should work
   - ✅ Forms should be usable

### **Test Loading States:**

1. **Page Load**
   - ✅ Loading spinner should appear
   - ✅ Content should load smoothly

2. **Form Submission**
   - ✅ Button should show "Creating..." or "Saving..."
   - ✅ Button should be disabled during submission

### **Test Error Handling:**

1. **Form Validation**
   - Submit empty form
   - ✅ Should show validation errors
   - ✅ Errors should be clear and helpful

2. **Network Errors**
   - Disconnect internet
   - Try to submit form
   - ✅ Should show error message

---

## 🔄 **7. Integration Testing**

### **Test Complete User Flow:**

1. **Landlord Flow**
   - Register as landlord
   - Verify email
   - Login
   - Add property
   - Add room to property
   - View property in search
   - ✅ All steps should work seamlessly

2. **Student/Parent Flow**
   - Register as student
   - Verify email
   - Login
   - Search for rooms
   - Filter by preferences
   - View room details
   - Check notifications
   - Edit profile
   - ✅ All steps should work seamlessly

3. **Admin Flow**
   - Login as admin
   - View statistics
   - Verify documents
   - Manage users
   - ✅ All admin functions should work

---

## 🐛 **8. Bug Testing**

### **Common Issues to Check:**

1. **Navigation**
   - ✅ All links should work
   - ✅ Back buttons should navigate correctly
   - ✅ Breadcrumbs should be accurate

2. **Forms**
   - ✅ All inputs should accept data
   - ✅ Validation should work
   - ✅ Submit should work
   - ✅ Cancel should work

3. **Data Display**
   - ✅ Empty states should show
   - ✅ Data should load correctly
   - ✅ Counts should be accurate

4. **Permissions**
   - ✅ Landlord pages should be protected
   - ✅ Admin pages should be protected
   - ✅ Unauthorized access should redirect

---

## 📝 **Test Checklist**

### **Property Management:**
- [ ] Can add property
- [ ] Can add room
- [ ] Property shows in list
- [ ] Room count updates
- [ ] Photos display correctly
- [ ] Amenities display correctly

### **Search & Filtering:**
- [ ] Search by location works
- [ ] Search by name works
- [ ] Price filter works
- [ ] Room type filter works
- [ ] Capacity filter works
- [ ] Amenity filter works
- [ ] Clear filters works
- [ ] Empty state shows

### **Notifications:**
- [ ] Bell icon shows
- [ ] Unread count displays
- [ ] Dropdown opens
- [ ] Notifications list
- [ ] Mark as read works
- [ ] Mark all read works
- [ ] Navigation works
- [ ] Time formatting correct

### **Profile Management:**
- [ ] Profile displays
- [ ] Edit page loads
- [ ] Can edit name
- [ ] Can edit phone
- [ ] Email is read-only
- [ ] Save works
- [ ] Cancel works
- [ ] Validation works

### **Admin Statistics:**
- [ ] Statistics page loads
- [ ] User stats correct
- [ ] Property stats correct
- [ ] Booking stats correct
- [ ] Review stats correct
- [ ] Financial stats correct
- [ ] Quick actions work

### **UI/UX:**
- [ ] Responsive on desktop
- [ ] Responsive on tablet
- [ ] Responsive on mobile
- [ ] Loading states show
- [ ] Error messages clear
- [ ] Success messages show

---

## 🚀 **Performance Testing**

### **Page Load Times:**
- Home page: < 2s
- Search page: < 2s
- Dashboard: < 2s
- Statistics: < 3s

### **Build Performance:**
- Build time: ~700ms
- Bundle size: ~528 KB
- Gzipped: ~148 KB

---

## 📊 **Test Results Template**

```markdown
## Test Session: [Date]

### Tester: [Name]
### Browser: [Chrome/Firefox/Safari]
### Device: [Desktop/Mobile/Tablet]

### Results:
- Property Management: ✅ PASS / ❌ FAIL
- Search & Filtering: ✅ PASS / ❌ FAIL
- Notifications: ✅ PASS / ❌ FAIL
- Profile Management: ✅ PASS / ❌ FAIL
- Admin Statistics: ✅ PASS / ❌ FAIL

### Issues Found:
1. [Issue description]
2. [Issue description]

### Notes:
[Additional observations]
```

---

## 🎯 **Success Criteria**

All features should:
- ✅ Load without errors
- ✅ Display correctly on all devices
- ✅ Handle user input properly
- ✅ Show appropriate feedback
- ✅ Navigate correctly
- ✅ Persist data correctly
- ✅ Handle errors gracefully

---

**Happy Testing! 🧪**
