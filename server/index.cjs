const express = require('express');
const cors = require('cors');
const sql = require('mssql/msnodesqlv8');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Database configuration using msnodesqlv8 for trusted connection
const dbConfig = {
    connectionString: 'Driver={ODBC Driver 17 for SQL Server};Server=(localdb)\\MSSQLLocalDB;Database=TestDb;Trusted_Connection=yes;'
};

let dbPool = null;

// Initialize Database Connection Pool
async function connectDatabase() {
    try {
        console.log('Connecting to SQL Server LocalDB...');
        dbPool = await sql.connect(dbConfig);
        console.log('Connected to SQL Server LocalDB successfully.');
    } catch (err) {
        console.error('Failed to connect to SQL Server LocalDB:', err.message);
    }
}

connectDatabase();

// Health Check and Database Connection status
app.get('/api/status', async (req, res) => {
    try {
        if (!dbPool) {
            return res.status(503).json({
                connected: false,
                message: 'Veritabanına bağlanılamadı. Lütfen sunucunun çalıştığından emin olun.'
            });
        }
        // Test query
        await dbPool.request().query('SELECT 1 as test');
        res.json({ connected: true, message: 'Veritabanı bağlantısı aktif.' });
    } catch (err) {
        console.error('Status check database error:', err.message);
        res.status(500).json({ connected: false, message: 'Veritabanı testi başarısız oldu: ' + err.message });
    }
});

// Login verification endpoint
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Lütfen e-posta adresi ve şifre girin.'
        });
    }

    try {
        if (!dbPool) {
            // Try to reconnect if pool is null
            await connectDatabase();
            if (!dbPool) {
                return res.status(500).json({
                    success: false,
                    message: 'Veritabanı bağlantısı kurulamadı.'
                });
            }
        }

        // Parameterized query to avoid SQL Injection
        const result = await dbPool.request()
            .input('emailParam', sql.VarChar, email.trim())
            .query('SELECT TOP 1 Id, FullName, Email, Password, CreatedDate FROM dbo.Users WHERE Email = @emailParam');

        if (result.recordset.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Geçersiz e-posta adresi veya şifre.'
            });
        }

        const user = result.recordset[0];

        // Compare password (using plain text as in the database schema)
        if (user.Password !== password) {
            return res.status(401).json({
                success: false,
                message: 'Geçersiz e-posta adresi veya şifre.'
            });
        }

        // Send back user data (excluding password)
        res.json({
            success: true,
            message: 'Giriş başarılı!',
            user: {
                id: user.Id,
                fullName: user.FullName,
                email: user.Email,
                createdDate: user.CreatedDate
            }
        });

    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({
            success: false,
            message: 'Sistem hatası: Giriş doğrulanırken bir hata oluştu. (' + err.message + ')'
        });
    }
});

// Password change endpoint
app.post('/api/change-password', async (req, res) => {
    const { email, currentPassword, newPassword } = req.body;

    if (!email || !currentPassword || !newPassword) {
        return res.status(400).json({ 
            success: false, 
            message: 'Lütfen tüm alanları doldurun.' 
        });
    }

    try {
        if (!dbPool) {
            await connectDatabase();
            if (!dbPool) {
                return res.status(500).json({ 
                    success: false, 
                    message: 'Veritabanı bağlantısı kurulamadı.' 
                });
            }
        }

        // Check if user exists and verify current password
        const result = await dbPool.request()
            .input('emailParam', sql.VarChar, email.trim())
            .query('SELECT TOP 1 Password FROM dbo.Users WHERE Email = @emailParam');

        if (result.recordset.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Kullanıcı bulunamadı.' 
            });
        }

        const user = result.recordset[0];

        if (user.Password !== currentPassword) {
            return res.status(401).json({ 
                success: false, 
                message: 'Mevcut şifre hatalı.' 
            });
        }

        // Update the password
        await dbPool.request()
            .input('emailParam', sql.VarChar, email.trim())
            .input('newPasswordParam', sql.VarChar, newPassword)
            .query('UPDATE dbo.Users SET Password = @newPasswordParam WHERE Email = @emailParam');

        res.json({
            success: true,
            message: 'Şifreniz başarıyla güncellendi!'
        });

    } catch (err) {
        console.error('Password change error:', err);
        res.status(500).json({ 
            success: false, 
            message: 'Şifre değiştirilirken bir hata oluştu: ' + err.message 
        });
    }
});

// Profile update endpoint
app.post('/api/update-profile', async (req, res) => {
    const { email, fullName } = req.body;

    if (!email || !fullName || !fullName.trim()) {
        return res.status(400).json({ 
            success: false, 
            message: 'Lütfen geçerli bir isim girin.' 
        });
    }

    try {
        if (!dbPool) {
            await connectDatabase();
            if (!dbPool) {
                return res.status(500).json({ 
                    success: false, 
                    message: 'Veritabanı bağlantısı kurulamadı.' 
                });
            }
        }

        // Update the user's FullName in the database
        await dbPool.request()
            .input('fullNameParam', sql.NVarChar, fullName.trim())
            .input('emailParam', sql.VarChar, email.trim())
            .query('UPDATE dbo.Users SET FullName = @fullNameParam WHERE Email = @emailParam');

        res.json({
            success: true,
            message: 'Profil bilgileriniz başarıyla güncellendi!',
            fullName: fullName.trim()
        });

    } catch (err) {
        console.error('Profile update error:', err);
        res.status(500).json({ 
            success: false, 
            message: 'Profil güncellenirken bir hata oluştu: ' + err.message 
        });
    }
});

// Start Express App
app.listen(PORT, () => {
    console.log(`Backend server is running on http://localhost:${PORT}`);
});
