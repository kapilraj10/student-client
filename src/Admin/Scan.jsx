import React, { useState, useEffect, useRef, useCallback } from 'react';
import './Scan.css';
import Sidebar from './Sidebar';
import { useNavigate } from 'react-router-dom';

const Scan = () => {
    // State management
    const [, setScanResult] = useState('');
    const [scanError, setScanError] = useState('');
    const [facingMode, setFacingMode] = useState('environment');
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const [showQRGenerator, setShowQRGenerator] = useState(false);
    const [qrType, setQrType] = useState('student');
    const [qrId, setQrId] = useState('');
    const [generatedQRData, setGeneratedQRData] = useState(null);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [qrLibsLoaded, setQrLibsLoaded] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [loading, setLoading] = useState(false);
    const [scanHistory, setScanHistory] = useState([]);
    const [userData, setUserData] = useState(null);
    const [attendanceRecords, setAttendanceRecords] = useState([]);
    const [showRecords, setShowRecords] = useState(false);
    // eslint-disable-next-line no-unused-vars
    const navigate = useNavigate();

    // Refs
    const videoRef = useRef(null);
    const scanCanvasRef = useRef(null);
    const generateCanvasRef = useRef(null);
    const qrCodeIntervalRef = useRef(null);

    // Load attendance records from localStorage on mount
    useEffect(() => {
        const savedRecords = localStorage.getItem('attendanceRecords');
        if (savedRecords) {
            setAttendanceRecords(JSON.parse(savedRecords));
        }
    }, []);

    // Save attendance records to localStorage whenever they change
    useEffect(() => {
        localStorage.setItem('attendanceRecords', JSON.stringify(attendanceRecords));
    }, [attendanceRecords]);

    // Load QR libraries dynamically
    useEffect(() => {
        const loadScript = (src, onLoad) => {
            const script = document.createElement('script');
            script.src = src;
            script.async = true;
            script.onload = onLoad;
            document.body.appendChild(script);
            return script;
        };

        const scriptJsQR = loadScript('https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js', () => {
            console.log('jsQR loaded');
            const scriptQRCode = loadScript('https://cdn.jsdelivr.net/npm/qrcode@1.5.1/build/qrcode.min.js', () => {
                console.log('qrcode loaded');
                setQrLibsLoaded(true);
            });
            return () => document.body.removeChild(scriptQRCode);
        });

        return () => {
            if (scriptJsQR && scriptJsQR.parentNode) {
                document.body.removeChild(scriptJsQR);
            }
            stopCamera();
        };
    }, []);

    // Responsive handling
    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
            if (!window.matchMedia('(max-width: 767px)').matches) {
                setShowMobileMenu(false);
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // QR Code generation effect
    useEffect(() => {
        if (generatedQRData && generateCanvasRef.current && window.QRCode) {
            const canvas = generateCanvasRef.current;
            const qrSize = 280;
            canvas.width = qrSize;
            canvas.height = qrSize;
            
            window.QRCode.toCanvas(canvas, generatedQRData, {
                width: qrSize,
                errorCorrectionLevel: 'H',
                margin: 4,
                color: {
                    dark: '#2b2d42',
                    light: '#ffffff'
                }
            }).then(() => {
                console.log('QR code generated successfully');
            }).catch((error) => {
                console.error('QR generation error:', error);
                showMessage('Failed to generate QR code.', 'error');
            });
        }
    }, [generatedQRData]);

    // Message display helper
    const showMessage = (msg, type) => {
        setMessage(msg);
        setMessageType(type);
        setTimeout(() => setMessage(''), 3000);
    };

    // Save attendance record
    const saveAttendanceRecord = (type, id) => {
        const newRecord = {
            id,
            type,
            timestamp: new Date().toISOString(),
            date: new Date().toLocaleDateString(),
            time: new Date().toLocaleTimeString(),
            status: 'present'
        };
        
        setAttendanceRecords(prev => [...prev, newRecord]);
        return newRecord;
    };

    // Camera management
    const startCamera = useCallback(async () => {
        setScanError('');
        setScanResult('');
        setLoading(true);
        stopCamera();
        
        try {
            const constraints = {
                video: { 
                    facingMode: facingMode,
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            };
            
            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.onloadedmetadata = () => {
                    videoRef.current.play().catch(err => {
                        console.error('Error playing video:', err);
                        showMessage('Error starting camera.', 'error');
                    });
                    setLoading(false);
                    if (qrLibsLoaded) {
                        setIsScanning(true);
                        startScanning();
                    }
                };
            }
        } catch (err) {
            console.error('Camera error:', err);
            setLoading(false);
            showMessage('Camera access denied. Please allow permissions.', 'error');
        }
    }, [facingMode, qrLibsLoaded]);

    const stopCamera = () => {
        if (videoRef.current?.srcObject) {
            videoRef.current.srcObject.getTracks().forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }
        setIsScanning(false);
        stopScanning();
    };

    // QR Scanning
    const startScanning = () => {
        stopScanning();
        qrCodeIntervalRef.current = setInterval(() => {
            if (videoRef.current?.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
                const canvas = scanCanvasRef.current;
                const context = canvas.getContext('2d');
                canvas.height = videoRef.current.videoHeight;
                canvas.width = videoRef.current.videoWidth;
                context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
                
                const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
                if (window.jsQR) {
                    const code = window.jsQR(imageData.data, imageData.width, imageData.height);
                    if (code) {
                        setScanResult(code.data);
                        stopScanning();
                        stopCamera();
                        handleScan(code.data);
                    }
                } else {
                    console.error('jsQR library not loaded');
                    showMessage('QR scanner not initialized', 'error');
                    stopScanning();
                }
            }
        }, 250);
    };

    const stopScanning = () => {
        if (qrCodeIntervalRef.current) {
            clearInterval(qrCodeIntervalRef.current);
            qrCodeIntervalRef.current = null;
        }
    };

    // Handle scan results
    const handleScan = (data) => {
        try {
            const result = JSON.parse(data);
            const now = new Date().getTime();
            const expirationTime = result.expires;
            
            if (result?.type && result?.id && expirationTime && now < expirationTime) {
                // Save attendance record
                // eslint-disable-next-line no-unused-vars
                const record = saveAttendanceRecord(result.type, result.id);
                
                // Add to scan history
                const newScan = {
                    id: result.id,
                    type: result.type,
                    timestamp: new Date().toISOString(),
                    status: 'success'
                };
                setScanHistory(prev => [newScan, ...prev.slice(0, 4)]);
                
                const successMsg = `Attendance marked for ${result.type}: ${result.id}`;
                showMessage(successMsg, 'success');
                
                // Set user data for display
                setUserData({
                    name: result.type === 'student' ? 'Student Name' : 'Teacher Name',
                    id: result.id,
                    type: result.type,
                    department: result.type === 'student' ? 'Computer Science' : 'Faculty of Education',
                    avatar: `https://randomuser.me/api/portraits/${result.type === 'student' ? 'men' : 'women'}/${Math.floor(Math.random() * 99) + 1}.jpg`
                });
                
                // Reset and restart camera after a delay
                setTimeout(() => {
                    setUserData(null);
                    startCamera();
                }, 3000);
            } else if (expirationTime && now >= expirationTime) {
                showMessage('QR code has expired. Please generate a new one.', 'error');
            } else {
                throw new Error('Invalid QR format');
            }
        // eslint-disable-next-line no-unused-vars
        } catch (error) {
            showMessage('Invalid QR code. Please scan a valid attendance QR.', 'error');
        }
    };

    // QR Generation
    const generateQRCode = () => {
        if (!qrId) {
            showMessage('Please enter an ID', 'error');
            return;
        }
        
        // Add an expiration time (e.g., 5 minutes from now)
        const expirationTime = new Date().getTime() + (5 * 60 * 1000);
        const qrData = {
            type: qrType,
            id: qrId,
            timestamp: new Date().toISOString(),
            expires: expirationTime
        };
        
        setGeneratedQRData(JSON.stringify(qrData));
        setShowQRGenerator(false);
        showMessage('QR Code generated!', 'success');
    };

    // Download QR as image
    const downloadQR = () => {
        if (!generateCanvasRef.current) return;
        
        const canvas = generateCanvasRef.current;
        const image = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = image;
        link.download = `${qrType}-${qrId}-qr.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showMessage('QR Code downloaded!', 'success');
    };

    // Copy QR data to clipboard
    const copyQRData = () => {
        if (!generatedQRData) return;
        
        navigator.clipboard.writeText(generatedQRData)
            .then(() => showMessage('QR data copied to clipboard!', 'success'))
            .catch(() => showMessage('Failed to copy data', 'error'));
    };

    // Toggle camera facing mode
    const toggleCamera = () => {
        setFacingMode(prev => {
            const newFacingMode = prev === 'environment' ? 'user' : 'environment';
            stopCamera();
            startCamera(newFacingMode);
            return newFacingMode;
        });
    };

    // Initialize camera on mount and when facingMode changes
    useEffect(() => {
        if (qrLibsLoaded && !showQRGenerator) {
            startCamera();
        }
        return () => {
            stopCamera();
        };
    }, [startCamera, qrLibsLoaded, showQRGenerator]);

    // Clear scan history
    const clearHistory = () => {
        setScanHistory([]);
        showMessage('Scan history cleared', 'success');
    };

    // Clear attendance records
    const clearAttendanceRecords = () => {
        setAttendanceRecords([]);
        localStorage.removeItem('attendanceRecords');
        showMessage('Attendance records cleared', 'success');
    };

    // Export attendance records as CSV
    const exportRecords = () => {
        if (attendanceRecords.length === 0) {
            showMessage('No records to export', 'error');
            return;
        }

        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "Type,ID,Date,Time,Status\n";
        
        attendanceRecords.forEach(record => {
            csvContent += `${record.type},${record.id},${record.date},${record.time},${record.status}\n`;
        });
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "attendance_records.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showMessage('Records exported successfully', 'success');
    };

    return (
        <div className="scan-layout">
            <Sidebar
                showMobileMenu={showMobileMenu}
                isMobile={isMobile}
                toggleMobileMenu={setShowMobileMenu}
            />
            
            <div className={`scan-content ${showMobileMenu ? 'menu-open' : ''}`}>
                <div className="mobile-header">
                    <button className="menu-toggle" onClick={() => setShowMobileMenu(!showMobileMenu)}>
                        <div></div>
                        <div></div>
                        <div></div>
                    </button>
                    <h2>QR Scanner</h2>
                </div>
                
                <div className="scan-container">
                    <h1 className="scan-title">
                        <span className="icon">📱</span> Scan QR Code for Attendance
                    </h1>
                    
                    {userData && (
                        <div className="user-card">
                            <div className="user-avatar">
                                <img src={userData.avatar} alt={userData.name} />
                            </div>
                            <div className="user-info">
                                <h3>{userData.name}</h3>
                                <p>ID: {userData.id}</p>
                                <p>{userData.department}</p>
                                <span className={`user-type ${userData.type}`}>{userData.type}</span>
                            </div>
                        </div>
                    )}
                    
                    {!generatedQRData ? (
                        <>
                            <div className="qr-reader-container">
                                <video 
                                    ref={videoRef} 
                                    className="qr-reader" 
                                    autoPlay 
                                    muted 
                                    playsInline 
                                    style={{ display: showQRGenerator ? 'none' : 'block' }}
                                />
                                {loading && (
                                    <div className="loading-overlay">
                                        <div className="spinner"></div>
                                        <p>Starting camera...</p>
                                    </div>
                                )}
                                {isScanning && !showQRGenerator && (
                                    <div className="qr-overlay-box">
                                        <div className="qr-box-border"></div>
                                        <div className="scan-line"></div>
                                    </div>
                                )}
                                <canvas ref={scanCanvasRef} style={{ display: 'none' }} />
                            </div>
                            
                            <div className="button-group">
                                <button 
                                    onClick={toggleCamera} 
                                    className="toggle-camera-button"
                                    disabled={showQRGenerator || loading}
                                >
                                    <span className="icon">🔄</span> Switch Camera
                                </button>
                                <button 
                                    onClick={() => {
                                        setShowQRGenerator(!showQRGenerator);
                                        if (showQRGenerator) {
                                            startCamera();
                                        } else {
                                            stopCamera();
                                        }
                                    }} 
                                    className="generate-qr-button"
                                >
                                    <span className="icon">🔲</span> {showQRGenerator ? 'Hide Generator' : 'Generate QR'}
                                </button>
                                <button 
                                    onClick={() => setShowRecords(true)} 
                                    className="view-records-button"
                                >
                                    <span className="icon">📊</span> View Records
                                </button>
                            </div>
                            
                            {showQRGenerator && (
                                <div className="qr-generator">
                                    <div className="form-group">
                                        <label>Type:</label>
                                        <select 
                                            value={qrType} 
                                            onChange={(e) => setQrType(e.target.value)}
                                            className="form-control"
                                        >
                                            <option value="student">Student</option>
                                            <option value="teacher">Teacher</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>ID:</label>
                                        <input
                                            type="text"
                                            value={qrId}
                                            onChange={(e) => setQrId(e.target.value)}
                                            placeholder="Enter ID"
                                            className="form-control"
                                        />
                                    </div>
                                    <button 
                                        onClick={generateQRCode} 
                                        className="generate-button"
                                    >
                                        <span className="icon">✨</span> Generate QR
                                    </button>
                                </div>
                            )}
                            
                            {scanHistory.length > 0 && (
                                <div className="scan-history">
                                    <div className="history-header">
                                        <h3>Recent Scans</h3>
                                        <button onClick={clearHistory} className="clear-history">
                                            <span className="icon">🗑️</span> Clear
                                        </button>
                                    </div>
                                    <div className="history-list">
                                        {scanHistory.map((scan, index) => (
                                            <div key={index} className={`history-item ${scan.status}`}>
                                                <div className="history-icon">
                                                    {scan.status === 'success' ? '✓' : '✗'}
                                                </div>
                                                <div className="history-details">
                                                    <p className="history-id">{scan.type}: {scan.id}</p>
                                                    <p className="history-time">
                                                        {new Date(scan.timestamp).toLocaleTimeString()}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="generated-qr-container">
                            <h3>Your QR Code</h3>
                            <div className="qr-code-wrapper">
                                <canvas 
                                    ref={generateCanvasRef} 
                                    width={280}
                                    height={280}
                                    style={{ width: '100%', height: 'auto' }}
                                />
                            </div>
                            <div className="qr-actions">
                                <button onClick={downloadQR} className="action-button download">
                                    <span className="icon">💾</span> Download
                                </button>
                                <button onClick={copyQRData} className="action-button copy">
                                    <span className="icon">📋</span> Copy Data
                                </button>
                                <button 
                                    onClick={() => {
                                        setGeneratedQRData(null);
                                        startCamera();
                                    }} 
                                    className="action-button back"
                                >
                                    <span className="icon">⬅️</span> Back to Scanner
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            
            {message && (
                <div className="modal-overlay">
                    <div className={`message-modal ${messageType}`}>
                        <div className="icon-container">
                            {messageType === 'success' ? (
                                <span className="icon success-icon">✓</span>
                            ) : (
                                <span className="icon error-icon">✗</span>
                            )}
                        </div>
                        <p>{message}</p>
                        <button onClick={() => setMessage('')} className="close-modal-button">
                            &times;
                        </button>
                    </div>
                </div>
            )}
            
            {showRecords && (
                <div className="modal-overlay">
                    <div className="records-modal">
                        <div className="records-header">
                            <h2>Attendance Records</h2>
                            <button onClick={() => setShowRecords(false)} className="close-modal-button">
                                &times;
                            </button>
                        </div>
                        <div className="records-content">
                            {attendanceRecords.length === 0 ? (
                                <p className="no-records">No attendance records found.</p>
                            ) : (
                                <div className="records-table-container">
                                    <table className="records-table">
                                        <thead>
                                            <tr>
                                                <th>Type</th>
                                                <th>ID</th>
                                                <th>Date</th>
                                                <th>Time</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {attendanceRecords.map((record, index) => (
                                                <tr key={index}>
                                                    <td>
                                                        <span className={`record-type ${record.type}`}>
                                                            {record.type}
                                                        </span>
                                                    </td>
                                                    <td>{record.id}</td>
                                                    <td>{record.date}</td>
                                                    <td>{record.time}</td>
                                                    <td>
                                                        <span className={`record-status ${record.status}`}>
                                                            {record.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                        <div className="records-footer">
                            <button onClick={exportRecords} className="export-button">
                                <span className="icon">📤</span> Export CSV
                            </button>
                            <button onClick={clearAttendanceRecords} className="clear-records-button">
                                <span className="icon">🗑️</span> Clear All
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
            {scanError && <p className="scan-error">Error: {scanError}</p>}
        </div>
    );
};

export default Scan;