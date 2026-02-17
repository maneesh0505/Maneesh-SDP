# Admin Operations Manual

## Table of Contents
1. [Admin Access](#admin-access)
2. [Dashboard Overview](#dashboard-overview)
3. [User Management](#user-management)
4. [File Oversight](#file-oversight)
5. [System Monitoring](#system-monitoring)
6. [Security Operations](#security-operations)
7. [Incident Response](#incident-response)
8. [Compliance & Auditing](#compliance--auditing)

---

## Admin Access

### Initial Setup

#### 1. Create Admin Account
Admin accounts must be created manually in the database for security:

```javascript
// MongoDB
db.users.insertOne({
  userId: "admin-001",
  emailHash: "<SHA-256 hash of admin email>",
  role: "admin",
  loginMethod: "email",
  password: "<bcrypt hashed password>",
  twoFactorSecret: "<TOTP secret>",
  createdAt: new Date(),
  isActive: true
});
```

#### 2. Enable 2FA
1. Log in to admin panel
2. Navigate to Settings → Security
3. Scan QR code with authenticator app (Google Authenticator, Authy)
4. Enter verification code
5. Save backup codes securely

#### 3. Configure IP Whitelist (Optional)
```env
# .env
ADMIN_IP_WHITELIST=192.168.1.100,10.0.0.50
```

### Login Process
1. Navigate to `/admin/login`
2. Enter email and password
3. Enter 2FA code from authenticator app
4. Session expires after 30 minutes of inactivity

### Password Requirements
- Minimum 12 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character
- Cannot reuse last 5 passwords

---

## Dashboard Overview

### Metrics Displayed

#### System Health
- **Uptime**: Current system uptime
- **API Response Time**: Average response time (last hour)
- **Error Rate**: Percentage of failed requests
- **Database Status**: MongoDB/PostgreSQL connection status
- **Redis Status**: Cache server status
- **IPFS Status**: Pinata connectivity

#### User Statistics
- **Total Users**: All registered users
- **Active Users (24h)**: Users who logged in today
- **New Users (7d)**: Registrations in the last week
- **User Growth**: Trend chart

#### File Statistics
- **Total Files**: All uploaded files
- **Active Files**: Non-expired, non-revoked files
- **Total Storage**: Sum of all file sizes
- **Files Uploaded (24h)**: Today's uploads
- **Files Downloaded (24h)**: Today's downloads

#### Security Alerts
- **Failed Login Attempts**: Last 24 hours
- **Suspicious Activity**: Anomaly detection alerts
- **Rate Limit Violations**: IPs hitting rate limits
- **Revoked Files**: Recently revoked files

### Dashboard Actions
- **Refresh**: Update metrics (auto-refreshes every 30s)
- **Export Report**: Download PDF/CSV of current metrics
- **View Logs**: Navigate to detailed logs
- **System Status**: Detailed health check

---

## User Management

### View All Users
**Path**: `/admin/users`

**Filters**:
- Role (Sender, Receiver, Admin)
- Login Method (Wallet, Email)
- Status (Active, Frozen, Deleted)
- Registration Date Range

**Columns**:
- User ID
- Email Hash / Wallet Address
- Role
- Login Method
- Last Login
- Files Uploaded
- Files Downloaded
- Status
- Actions

### User Details
Click on a user to view:
- **Profile**: Full user information
- **Activity Log**: Login history, IP addresses
- **Files**: All files uploaded/received
- **Access Logs**: Download history
- **Security Events**: Failed logins, suspicious activity

### User Actions

#### Freeze User
**When to use**: Suspicious activity, policy violation, user request

**Steps**:
1. Navigate to user details
2. Click "Freeze Account"
3. Enter reason (required)
4. Confirm action
5. User receives email notification

**Effect**:
- User cannot log in
- Existing sessions invalidated
- Files remain accessible to receivers
- Can be unfrozen by admin

#### Delete User
**When to use**: GDPR deletion request, permanent ban

**Steps**:
1. Navigate to user details
2. Click "Delete Account"
3. Select deletion type:
   - **Soft Delete**: Mark as deleted, retain data
   - **Hard Delete**: Permanently remove all data
4. Enter admin password
5. Confirm action

**Effect**:
- User cannot log in
- Files are revoked (if hard delete)
- Data anonymized or removed

#### Reset Password
**When to use**: User forgot password, security incident

**Steps**:
1. Navigate to user details
2. Click "Reset Password"
3. Temporary password sent to user's email
4. User must change on next login

---

## File Oversight

### View All Files
**Path**: `/admin/files`

**Filters**:
- Status (Active, Expired, Revoked)
- Date Range
- Sender
- File Size Range
- Access Count

**Columns**:
- File ID
- Sender
- IPFS CID
- Size
- Uploaded At
- Expiry
- Max Access
- Used Access
- Status
- Actions

### File Details
Click on a file to view:
- **Metadata**: CID, size, timestamps
- **Access Policy**: Expiry, max downloads, receivers
- **Access Logs**: Who downloaded, when
- **Blockchain Events**: On-chain transaction history

### File Actions

#### Emergency Revoke
**When to use**: Illegal content, security breach, court order

**Steps**:
1. Navigate to file details
2. Click "Emergency Revoke"
3. Enter reason (required, logged on blockchain)
4. Enter admin password
5. Confirm action

**Effect**:
- File immediately inaccessible
- On-chain revocation event emitted
- Sender and receivers notified
- IPFS content remains (cannot delete from IPFS)

**Important**: Admins CANNOT view file contents (encrypted)

#### View Access Logs
**Path**: `/admin/files/:fileId/logs`

**Information**:
- Receiver address
- Access timestamp
- IP address
- User agent
- Success/Failure
- Blockchain transaction hash

---

## System Monitoring

### Real-Time Logs
**Path**: `/admin/logs`

**Log Types**:
- **Info**: Normal operations
- **Warning**: Potential issues
- **Error**: Failures requiring attention
- **Security**: Authentication, authorization events

**Filters**:
- Log Level
- Time Range
- Source (Backend, Frontend, Blockchain)
- User ID
- IP Address

### Metrics & Analytics

#### API Performance
- Request rate (requests/minute)
- Response time distribution
- Error rate by endpoint
- Slowest endpoints

#### Database Performance
- Query execution time
- Connection pool usage
- Index hit rate
- Slow queries

#### IPFS Performance
- Pin success rate
- Average pin time
- Failed pins
- Storage usage

### Alerts Configuration
**Path**: `/admin/alerts`

**Alert Types**:
- High error rate (>5% in 5 minutes)
- Slow API response (>2s average)
- Failed logins (>10 from same IP)
- Database connection failure
- Redis connection failure
- IPFS pin failure

**Notification Channels**:
- Email
- Slack
- SMS (Twilio)
- Webhook

---

## Security Operations

### Failed Login Monitoring
**Path**: `/admin/security/logins`

**View**:
- IP address
- User ID (if known)
- Timestamp
- Failure reason
- Attempts count

**Actions**:
- Block IP address
- Freeze user account
- Require password reset

### Suspicious Activity Detection

#### Indicators
- Multiple failed logins
- Unusual download patterns
- Access from new locations
- Rapid file uploads
- API abuse

#### Response
1. Review activity details
2. Check user history
3. Freeze account if necessary
4. Contact user for verification
5. Document incident

### IP Blocking
**Path**: `/admin/security/blocked-ips`

**Add IP Block**:
1. Enter IP address or CIDR range
2. Enter reason
3. Set duration (temporary or permanent)
4. Confirm

**Effect**:
- All requests from IP blocked
- Returns 403 Forbidden

---

## Incident Response

### Security Incident Procedure

#### 1. Detection
- Automated alerts
- User reports
- Manual discovery

#### 2. Assessment
- Determine severity (Low, Medium, High, Critical)
- Identify affected users/files
- Document initial findings

#### 3. Containment
- Freeze affected accounts
- Revoke compromised files
- Block malicious IPs
- Disable compromised features

#### 4. Investigation
- Review logs
- Analyze blockchain events
- Identify root cause
- Document timeline

#### 5. Remediation
- Patch vulnerabilities
- Restore services
- Notify affected users
- Update security policies

#### 6. Post-Incident
- Conduct post-mortem
- Update documentation
- Implement preventive measures
- Report to stakeholders

### Data Breach Response
If user data is compromised:
1. **Immediate**: Freeze all affected accounts
2. **Within 24h**: Notify affected users
3. **Within 72h**: Report to authorities (GDPR)
4. **Within 7d**: Publish incident report

---

## Compliance & Auditing

### GDPR Compliance

#### User Rights
- **Right to Access**: Export user data
- **Right to Erasure**: Delete user account
- **Right to Portability**: Provide data in JSON format
- **Right to Rectification**: Update user information

#### Data Export
**Path**: `/admin/users/:userId/export`

**Format**: JSON file containing:
- User profile
- File metadata (not content)
- Access logs
- Login history

#### Data Deletion
**Path**: `/admin/users/:userId/delete`

**Options**:
- Anonymize data (retain for analytics)
- Complete deletion (GDPR request)

### Audit Logs
**Path**: `/admin/audit`

**Logged Actions**:
- User freeze/unfreeze
- File revocation
- Password resets
- Admin login/logout
- Configuration changes
- Data exports

**Log Format**:
```json
{
  "timestamp": "2026-02-12T10:30:00Z",
  "adminId": "admin-001",
  "action": "FREEZE_USER",
  "targetUserId": "user-12345",
  "reason": "Suspicious activity",
  "ipAddress": "192.168.1.100",
  "success": true
}
```

### Export Audit Logs
**Path**: `/admin/audit/export`

**Formats**:
- CSV
- JSON
- PDF Report

**Filters**:
- Date range
- Admin ID
- Action type
- Target user

---

## Best Practices

### Daily Tasks
- [ ] Review dashboard metrics
- [ ] Check security alerts
- [ ] Monitor error logs
- [ ] Verify backup status

### Weekly Tasks
- [ ] Review user growth trends
- [ ] Analyze file upload/download patterns
- [ ] Check system performance metrics
- [ ] Review and respond to user reports

### Monthly Tasks
- [ ] Export and archive audit logs
- [ ] Review and update security policies
- [ ] Conduct security audit
- [ ] Update documentation

### Security Guidelines
1. **Never share admin credentials**
2. **Always use 2FA**
3. **Log out when not in use**
4. **Review audit logs regularly**
5. **Document all actions**
6. **Follow incident response procedures**
7. **Keep software updated**
8. **Verify user requests before taking action**

---

## Emergency Contacts

### Technical Issues
- **DevOps Team**: devops@yourdomain.com
- **Database Admin**: dba@yourdomain.com
- **Security Team**: security@yourdomain.com

### Legal/Compliance
- **Legal Counsel**: legal@yourdomain.com
- **DPO (Data Protection Officer)**: dpo@yourdomain.com

### External Services
- **Pinata Support**: support@pinata.cloud
- **MongoDB Atlas**: support@mongodb.com
- **Polygon Network**: support@polygon.technology

---

## Appendix

### Admin Keyboard Shortcuts
- `Ctrl + D`: Dashboard
- `Ctrl + U`: Users
- `Ctrl + F`: Files
- `Ctrl + L`: Logs
- `Ctrl + S`: Security
- `Ctrl + Q`: Logout

### Common Error Codes
- `AUTH_001`: Invalid credentials
- `AUTH_002`: 2FA required
- `AUTH_003`: Account frozen
- `FILE_001`: File not found
- `FILE_002`: Access denied
- `FILE_003`: File expired
- `SYS_001`: Database connection error
- `SYS_002`: Redis connection error
- `SYS_003`: IPFS connection error
