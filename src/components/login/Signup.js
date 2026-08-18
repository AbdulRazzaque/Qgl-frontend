import React, { useState, useEffect } from 'react';
import { CssBaseline, Container, TextField, Typography, Button, Paper, IconButton, CircularProgress, Box } from '@mui/material';
import { AccountCircle, Email, Key, ArrowBack, Refresh } from '@mui/icons-material';
import logo from '../../images/logo.png';
import axios from 'axios';
import { useHistory } from 'react-router-dom';
import './signup.scss';
import InputAdornment from '@mui/material/InputAdornment';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const useStyles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(45deg, #0F172A 30%, #0F172A 90%)',
  },
  formContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '24px',
    background: 'rgba(255, 255, 255, 0.95)',
    borderRadius: '15px',
    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.4)',
    width: '100%',
  },
  logo: {
    width: '110px',
    marginBottom: '10px',
  },
  portal: {
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#111315',
    textShadow: '1px 1px 3px rgba(0, 0, 0, 0.2)',
    marginBottom: '5px',
    textAlign: 'center',
  },
  title: {
    fontSize: '1.6rem',
    fontWeight: 'bold',
    marginBottom: '15px',
    color: '#333',
    textAlign: 'center',
  },
  customButton: {
    background: 'linear-gradient(45deg, #FE6B8B 30%, #FF8E53 90%)',
    color: 'white',
    borderRadius: '25px',
    padding: '12px 20px',
    fontSize: '1.1rem',
    fontWeight: 'bold',
    marginTop: '20px',
    marginBottom: '10px',
    boxShadow: '0 3px 5px 2px rgba(255, 105, 135, 0.3)',
    transition: 'all 0.3s ease',
  },
  secondaryButton: {
    borderColor: '#FE6B8B',
    color: '#FE6B8B',
    borderRadius: '25px',
    padding: '10px 20px',
    fontSize: '0.95rem',
    fontWeight: 'bold',
    textTransform: 'none',
  },
  form: {
    width: '100%',
    marginTop: '10px',
  },
  toggleLink: {
    cursor: 'pointer',
    color: '#FE6B8B',
    fontWeight: 'bold',
    fontSize: '0.9rem',
    marginTop: '15px',
    textDecoration: 'underline',
    textAlign: 'center',
  },
};

const Signup = () => {
  // Login Mode: 'otp' or 'password'
  const [loginMode, setLoginMode] = useState('otp');

  // OTP Flow States
  // step 1: Email input -> Verify button
  // step 2: OTP input -> Verify OTP button & Resend OTP button
  const [otpStep, setOtpStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // Password Login States
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [showLoginForm, setShowLoginForm] = useState(true);
  const history = useHistory();

  // Cooldown countdown timer for Resend OTP
  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setInterval(() => {
        setCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  const showToastError = (msg) => {
    toast.error(msg, {
      position: 'top-right',
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      theme: 'light',
    });
  };

  const showToastSuccess = (msg) => {
    toast.success(msg, {
      position: 'top-right',
      autoClose: 4000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      theme: 'light',
    });
  };

  // STEP 1: Verify Email & Request OTP
  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    if (!email) {
      showToastError('Please enter a registered email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${process.env.REACT_APP_DEVELOPMENT}/api/send-otp`, { email });
      if (res.data.success) {
        showToastSuccess(res.data.message || 'OTP sent successfully to your registered Gmail address.');
        setOtpStep(2);
        setCooldown(60); // 60 seconds cooldown
      }
    } catch (error) {
      const errMsg = error.response?.data?.message || 'This email address is not registered or authorized to access the system.';
      showToastError(`⚠️ Not Registered Email ID: ${errMsg}`);
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: Verify OTP
  const handleVerifyOtp = async (e) => {
    if (e) e.preventDefault();
    if (!otp || otp.length !== 6) {
      showToastError('Please enter valid 6-digit OTP code.');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${process.env.REACT_APP_DEVELOPMENT}/api/verify-otp`, { email, otp });
      if (res.data.success) {
        const accessToken = res.data.user?.name || res.data.token;
        sessionStorage.setItem('accessToken', accessToken);
        showToastSuccess('OTP Verified Successfully! Logging in...');
        setShowLoginForm(false);
        setTimeout(() => {
          history.push('/Home');
        }, 500);
      }
    } catch (error) {
      const errMsg = error.response?.data?.message || 'Invalid OTP';
      showToastError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (cooldown > 0) return;
    setLoading(true);
    try {
      const res = await axios.post(`${process.env.REACT_APP_DEVELOPMENT}/api/resend-otp`, { email });
      if (res.data.success) {
        showToastSuccess(res.data.message || 'New OTP sent to your email.');
        setCooldown(60);
      }
    } catch (error) {
      const errMsg = error.response?.data?.message || 'This email address is not registered or authorized to access the system.';
      showToastError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  // Legacy Password Login Submit Handler
  const handlePasswordLogin = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${process.env.REACT_APP_DEVELOPMENT}/api/login`, { name, password });
      const accessToken = res.data?.user?.name;

      if (accessToken) {
        sessionStorage.setItem('accessToken', accessToken);
        setShowLoginForm(false);
        setTimeout(() => {
          history.push('/Home');
        }, 500);
      } else {
        throw new Error('Authentication failed');
      }
    } catch (error) {
      showToastError(error.response?.data?.message || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <div style={useStyles.container}>
      <CssBaseline />
      <ToastContainer />
      {showLoginForm && (
        <Container component="main" maxWidth="xs">
          <Paper elevation={3} style={useStyles.formContainer}>
            <img src={logo} alt="Logo" style={useStyles.logo} />
            <Typography component="h1" variant="h5" style={useStyles.portal}>
              Payment Portal
            </Typography>
            <Typography component="h2" style={useStyles.title}>
              {loginMode === 'otp' ? 'Gmail OTP Login' : 'Password Login'}
            </Typography>

            {/* GMAIL OTP LOGIN FLOW */}
            {loginMode === 'otp' && (
              <>
                {/* STEP 1: Gmail Input Field & Verify Button */}
                {otpStep === 1 && (
                  <form style={useStyles.form} onSubmit={handleSendOtp} autoComplete="off">
                    <TextField
                      variant="outlined"
                      margin="normal"
                      required
                      fullWidth
                      id="email"
                      label="Gmail / Email Address"
                      name="email"
                      type="email"
                      autoComplete="email"
                      autoFocus
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="codewithar@gmail.com"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Email style={{ color: '#FE6B8B' }} />
                          </InputAdornment>
                        ),
                      }}
                    />

                    <Button
                      type="submit"
                      fullWidth
                      variant="contained"
                      disabled={loading}
                      style={useStyles.customButton}
                    >
                      {loading ? <CircularProgress size={24} color="inherit" /> : 'Verify'}
                    </Button>
                  </form>
                )}

                {/* STEP 2: OTP Input Field, Verify OTP Button & Resend OTP Button */}
                {otpStep === 2 && (
                  <form style={useStyles.form} onSubmit={handleVerifyOtp} autoComplete="off">
                    <Typography variant="body2" style={{ color: '#555', marginBottom: '10px', textAlign: 'center' }}>
                      OTP sent to: <strong>{email}</strong>
                    </Typography>

                    <TextField
                      variant="outlined"
                      margin="normal"
                      required
                      fullWidth
                      id="otp"
                      label="Enter 6-Digit OTP"
                      name="otp"
                      type="text"
                      autoFocus
                      inputProps={{ maxLength: 6, style: { letterSpacing: '4px', fontSize: '1.2rem', textAlign: 'center' } }}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Key style={{ color: '#FE6B8B' }} />
                          </InputAdornment>
                        ),
                      }}
                    />

                    <Button
                      type="submit"
                      fullWidth
                      variant="contained"
                      disabled={loading}
                      style={useStyles.customButton}
                    >
                      {loading ? <CircularProgress size={24} color="inherit" /> : 'Verify OTP'}
                    </Button>

                    <Box display="flex" justifyContent="space-between" alignItems="center" mt={2}>
                      <Button
                        variant="outlined"
                        onClick={handleResendOtp}
                        disabled={cooldown > 0 || loading}
                        startIcon={<Refresh />}
                        style={useStyles.secondaryButton}
                      >
                        {cooldown > 0 ? `Resend OTP (${cooldown}s)` : 'Resend OTP'}
                      </Button>

                      <Button
                        size="small"
                        onClick={() => { setOtpStep(1); setOtp(''); }}
                        startIcon={<ArrowBack />}
                        style={{ color: '#666', textTransform: 'none' }}
                      >
                        Change Email
                      </Button>
                    </Box>
                  </form>
                )}
              </>
            )}

            {/* LEGACY USERNAME & PASSWORD LOGIN */}
            {loginMode === 'password' && (
              <form style={useStyles.form} onSubmit={handlePasswordLogin} autoComplete="off">
                <TextField
                  variant="outlined"
                  margin="normal"
                  required
                  fullWidth
                  id="name"
                  label="Name"
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="on"
                  autoFocus
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <AccountCircle style={{ color: '#FE6B8B' }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  variant="outlined"
                  margin="normal"
                  required
                  fullWidth
                  name="password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="off"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={togglePasswordVisibility}>
                          {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  disabled={loading}
                  style={useStyles.customButton}
                >
                  {loading ? <CircularProgress size={24} color="inherit" /> : 'Login'}
                </Button>
              </form>
            )}

            {/* TOGGLE BETWEEN GMAIL OTP AND PASSWORD LOGIN */}
            <Typography
              style={useStyles.toggleLink}
              onClick={() => {
                setLoginMode((prev) => (prev === 'otp' ? 'password' : 'otp'));
                setOtpStep(1);
                setOtp('');
              }}
            >
              {loginMode === 'otp' ? 'Or login with Name & Password' : 'Or login with Gmail OTP'}
            </Typography>
          </Paper>
        </Container>
      )}
    </div>
  );
};

export default Signup;
