# API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication

All authenticated endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Auth Endpoints

### Register User
```http
POST /auth/register
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "role": "customer"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "phone": "+1234567890",
      "role": "customer"
    }
  }
}
```

### Login
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Get Profile
```http
GET /auth/profile
Authorization: Bearer <token>
```

---

## Appointment Endpoints

### Create Appointment
```http
POST /appointments
Authorization: Bearer <token>
Role: customer
```

**Request Body:**
```json
{
  "serviceProviderId": "uuid",
  "locationId": "uuid",
  "appointmentDate": "2024-01-15",
  "startTime": "10:00",
  "endTime": "10:30",
  "notes": "Optional notes"
}
```

### Get Appointments
```http
GET /appointments
Authorization: Bearer <token>
```

Returns appointments based on user role:
- **Customer**: Their own appointments
- **Provider**: Appointments with them
- **Manager/Admin**: All appointments

### Get Appointment Details
```http
GET /appointments/:id
Authorization: Bearer <token>
```

### Update Appointment
```http
PUT /appointments/:id
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "appointmentDate": "2024-01-16",
  "startTime": "11:00",
  "endTime": "11:30",
  "status": "confirmed",
  "notes": "Updated notes"
}
```

### Cancel Appointment
```http
DELETE /appointments/:id
Authorization: Bearer <token>
```

---

## Provider Endpoints

### Get Working Hours
```http
GET /providers/working-hours
Authorization: Bearer <token>
Role: service_provider
```

### Set Working Hours
```http
POST /providers/working-hours
Authorization: Bearer <token>
Role: service_provider
```

**Request Body:**
```json
{
  "dayOfWeek": 1,
  "startTime": "09:00",
  "endTime": "17:00",
  "isActive": true
}
```

### Get Time Off
```http
GET /providers/time-off
Authorization: Bearer <token>
Role: service_provider
```

### Create Time Off
```http
POST /providers/time-off
Authorization: Bearer <token>
Role: service_provider
```

**Request Body:**
```json
{
  "startDate": "2024-02-01",
  "endDate": "2024-02-07",
  "type": "vacation",
  "reason": "Family vacation"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "startDate": "2024-02-01",
    "endDate": "2024-02-07",
    "type": "vacation",
    "reason": "Family vacation"
  },
  "affectedAppointments": 3
}
```

### Delete Time Off
```http
DELETE /providers/time-off/:id
Authorization: Bearer <token>
Role: service_provider
```

### Get Available Slots
```http
GET /providers/available-slots?providerId=uuid&date=2024-01-15
```

**Response:**
```json
{
  "success": true,
  "data": ["09:00", "09:30", "10:00", "10:30", "14:00", "14:30"]
}
```

---

## Location Endpoints

### Get All Locations
```http
GET /locations?search=downtown
```

### Get Location Details
```http
GET /locations/:id
```

### Create Location
```http
POST /locations
Authorization: Bearer <token>
Role: admin, manager
```

**Request Body:**
```json
{
  "name": "Downtown Medical Center",
  "address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "zipCode": "10001",
  "phone": "+1234567890",
  "businessOwnerId": "uuid"
}
```

### Get Providers by Location
```http
GET /locations/:locationId/providers?search=john
```

---

## Admin Endpoints

### Get Business Owners
```http
GET /admin/business-owners
Authorization: Bearer <token>
Role: admin
```

### Create Business Owner
```http
POST /admin/business-owners
Authorization: Bearer <token>
Role: admin
```

**Request Body:**
```json
{
  "name": "Healthcare Group",
    "type": "individual_services",
  "description": "Leading individual_services provider"
}
```

### Delete Business Owner
```http
DELETE /admin/business-owners/:id
Authorization: Bearer <token>
Role: admin
```

### Assign Manager
```http
POST /admin/assign-manager
Authorization: Bearer <token>
Role: admin
```

**Request Body:**
```json
{
  "managerId": "uuid",
  "businessOwnerId": "uuid",
  "locationId": "uuid"
}
```

### Assign Service Provider
```http
POST /admin/assign-provider
Authorization: Bearer <token>
Role: admin
```

**Request Body:**
```json
{
  "providerId": "uuid",
  "businessOwnerId": "uuid",
  "locationId": "uuid"
}
```

### Get Users
```http
GET /admin/users?role=service_provider
Authorization: Bearer <token>
Role: admin
```

### Delete User
```http
DELETE /admin/users/:id
Authorization: Bearer <token>
Role: admin
```

---

## Notification Endpoints

### Get Notifications
```http
GET /notifications?unreadOnly=true
Authorization: Bearer <token>
```

### Mark Notification as Read
```http
PUT /notifications/:id/read
Authorization: Bearer <token>
```

---

## Misc Endpoints

### Update Provider Availability
```http
PUT /availability
Authorization: Bearer <token>
Role: service_provider, manager
```

**Request Body:**
```json
{
  "locationId": "uuid",
  "status": "available"
}
```

### Get Provider Availability
```http
GET /availability/:providerId
```

### Search Providers
```http
GET /search/providers?name=john&specialty=cardiology&locationId=uuid
```

---

## Error Responses

All endpoints may return these error responses:

**400 Bad Request:**
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    {
      "path": "email",
      "message": "Invalid email address"
    }
  ]
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "error": "No token provided"
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "error": "Insufficient permissions"
}
```

**404 Not Found:**
```json
{
  "success": false,
  "error": "Resource not found"
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "error": "Internal server error"
}
```

---

## Rate Limiting

The API is rate-limited to 100 requests per 15 minutes per IP address.

## CORS

The API accepts requests from:
- http://localhost:5173 (web app)
- http://localhost:19006 (mobile app)

Configure additional origins in the backend `.env` file.

