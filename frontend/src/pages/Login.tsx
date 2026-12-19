import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import './Login.css';

function Login(){
  const {login}=useAuth();
  const navigate=useNavigate();

  const [email, setEmail]=useState('');
  const [password, setPassword]=useState('');
  const [showPassword, setShowPassword]=useState(false);
  const [error, setError]=useState('');
  const [loading, setLoading]=useState(false);

  async function handleSubmit(e:
    React.FormEvent<HTMLFormElement>){
      e.preventDefault();
      setError('');
      setLoading(true);

      try{
        await login(email, password); navigate('/');

      } catch{
        setError('Invalid email or password.');
      }finally{
        setLoading(false);
      }
    }

    return(
      <div className="login-page">
        <div className="login-brand">
          <div className="brand-content">
            <h1>Stock<span>Pilot</span></h1>

            <div className="brand-line"></div>
            <h2>Manage your inventory.<br/>Stay in control.</h2>
            <p>
              A smarter way to manage products, monitor stock levels, track purchases and keep your business running smoothly.
            </p>

            <div className="brand-footer">
              INVENTORY MANAGEMENT MADE SIMPLE
            </div>
          </div>
        </div>

        <div className="login-form-section">
          <div className="login-card">
            <div className="login-heading">
              <h2>Welcome back!</h2>
              <p>Enter your credentials to access your dashboard.</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="login-input-group">
                <label htmlFor="email">Email address</label>
                <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e)=>setEmail(e.target.value)}
                required
                />
              </div>

              <div className="login-input-group">
                <label htmlFor="password">Password</label>
                <div className="password-input-wrapper">
                  <input
                  id="password"
                  type={showPassword?'text':'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e)=>setPassword(e.target.value)}
                  required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={()=>setShowPassword((visible)=>!visible)}
                    aria-label={showPassword?'Hide password':'Show password'}
                    aria-pressed={showPassword}
                  >
                    {showPassword?<EyeOff size={19}/>:<Eye size={19}/>}
                  </button>
                </div>
              </div>

              {error&&(
                <div className="login-error">
                  {error}
                </div>
              )}
              <button type="submit" disabled={loading}>
                {loading?'Signing in...':'Sign In'}
              </button>
            </form>

            <div className="login bottom">
              <p>StockPilot Inventory Management System</p>
            </div>
          </div>
        </div>
      </div>
    );
}

export default Login;