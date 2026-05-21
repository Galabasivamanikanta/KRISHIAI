import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';

function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    password: '',
    village: '',
    district: '',
    state: '',
    preferredLanguage: 'en'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      await register(form);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to register. Please verify your information.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page-shell auth-shell">
      <h2>Create account</h2>
      <p>Register to save predictions and manage your crop history.</p>
      <form className="auth-form" onSubmit={handleSubmit}>
        <label>
          Full Name
          <input name="name" type="text" value={form.name} onChange={handleChange} required />
        </label>
        <label>
          Phone
          <input name="phone" type="text" value={form.phone} onChange={handleChange} required />
        </label>
        <label>
          Password
          <input name="password" type="password" value={form.password} onChange={handleChange} required />
        </label>
        <label>
          Village
          <input name="village" type="text" value={form.village} onChange={handleChange} required />
        </label>
        <label>
          District
          <input name="district" type="text" value={form.district} onChange={handleChange} required />
        </label>
        <label>
          State
          <input name="state" type="text" value={form.state} onChange={handleChange} required />
        </label>
        <label>
          Preferred language
          <select name="preferredLanguage" value={form.preferredLanguage} onChange={handleChange}>
            <option value="en">English</option>
            <option value="hi">Hindi</option>
            <option value="te">Telugu</option>
          </select>
        </label>
        <button type="submit" disabled={loading}>
          {loading ? 'Registering…' : 'Create account'}
        </button>
        {error && <p className="error">{error}</p>}
      </form>
      <p className="auth-footer">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </section>
  );
}

export default RegisterPage;
