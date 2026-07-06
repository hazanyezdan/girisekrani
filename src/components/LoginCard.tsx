import React, { useState } from 'react';

export interface User {
    id: string | number;
    fullName: string;
    email: string;
    createdDate: string;
    avatar?: string;
    themeColor?: string;
}

interface LoginCardProps {
    onLoginSuccess: (user: User) => void;
    dbStatus: 'connected' | 'disconnected' | 'connecting';
}

export const LoginCard: React.FC<LoginCardProps> = ({ onLoginSuccess, dbStatus }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email.trim() || !password) {
            setError('Lütfen tüm alanları doldurun.');
            return;
        }

        setError(null);
        setLoading(true);

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Giriş işlemi başarısız.');
            }

            onLoginSuccess(data.user);
        } catch (err: any) {
            setError(err.message || 'Sunucuyla bağlantı kurulamadı.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="glass-card">
            {/* Database status banner */}
            <div className="card-header">
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                    {dbStatus === 'connected' && (
                        <div className="status-badge connected">
                            <span className="status-dot"></span>
                            Veritabanı Bağlı
                        </div>
                    )}
                    {dbStatus === 'connecting' && (
                        <div className="status-badge connecting">
                            <span className="status-dot"></span>
                            Veritabanına Bağlanıyor...
                        </div>
                    )}
                    {dbStatus === 'disconnected' && (
                        <div className="status-badge disconnected">
                            <span className="status-dot"></span>
                            Veritabanı Çevrimdışı
                        </div>
                    )}
                </div>

                {/* Shield / Key logo icon */}
                <div className="card-logo">
                    <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                    </svg>
                </div>

                <h1 className="card-title">Kullanıcı Girişi</h1>
                <p className="card-subtitle">Devam etmek için hesabınıza giriş yapın</p>
            </div>

            <form className="login-form" onSubmit={handleSubmit}>
                {error && (
                    <div className="feedback-banner error">
                        <svg style={{ width: '18px', height: '18px' }} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                        </svg>
                        {error}
                    </div>
                )}

                <div className="form-group">
                    <label className="input-label" htmlFor="email">E-Posta</label>
                    <div className="input-container">
                        <input
                            type="email"
                            id="email"
                            className="input-field"
                            placeholder="isim@sirket.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            disabled={loading}
                        />
                        <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                        </svg>
                    </div>
                </div>

                <div className="form-group">
                    <label className="input-label" htmlFor="password">Şifre</label>
                    <div className="input-container">
                        <input
                            type={showPassword ? 'text' : 'password'}
                            id="password"
                            className="input-field"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            disabled={loading}
                        />
                        <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                        </svg>

                        {/* Toggle password visibility */}
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            style={{
                                position: 'absolute',
                                right: '10px',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                color: 'var(--text-muted)',
                                display: 'flex',
                                alignItems: 'center'
                            }}
                            tabIndex={-1}
                        >
                            {showPassword ? (
                                <svg style={{ position: 'static', width: '20px', height: '20px' }} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.815 7.815L21 21m-3.955-3.955-3.9 3.9m0 0-1.5-1.5M12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z" />
                                </svg>
                            ) : (
                                <svg style={{ position: 'static', width: '20px', height: '20px' }} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                </svg>
                            )}
                        </button>
                    </div>
                </div>

                <button type="submit" className="submit-btn" disabled={loading || dbStatus === 'disconnected'}>
                    {loading ? (
                        <>
                            <span className="spinner"></span>
                            Giriş Yapılıyor...
                        </>
                    ) : (
                        <>
                            Giriş Yap
                        </>
                    )}
                </button>
            </form>
        </div>
    );
};
