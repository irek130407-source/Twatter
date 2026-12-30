import { Link, useNavigate } from 'react-router';
import './RegisterForm.scss';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from '../model/RegisterShema';
import { axiosinstance } from '../../../shared/axiosInstance/axiosInstance';
import { authStorage } from '../../../shared/lib/storage/authStorage';
import { useState } from 'react';
import { useAuth } from '../../AuthProvider/context/AuthContext';

function RegisterForm() {
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { setActualyUser } = useAuth()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', rpassword: '' },
    mode: 'all',
  });

  const onRegisterSubmit = async (data) => {
    setError('');

    try {
      const res = await axiosinstance.post('/api/auth/register', data);
      authStorage.setTokens({
        accessToken: res.data.accessToken,
        refreshToken: res.data.refreshToken,
      });
      setActualyUser(res.data.user);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };


  return (
    <form className="register-form" onSubmit={handleSubmit(onRegisterSubmit)} noValidate>
      <h2>Регистрация</h2>

      <label htmlFor="name">Имя</label>
      <input
        type="text"
        name="name"
        autoComplete="name"
        {...register('name')}
        id="name"
        placeholder="Введите ваше имя"
      />
      {errors.name && <p>{errors.name.message}</p>}

      <label htmlFor="email">Электронная почта</label>
      <input
        type="email"
        name="email"
        {...register('email')}
        id="email"
        placeholder="email@example.ru"
      />
      {errors.email && <p>{errors.email.message}</p>}

      <label htmlFor="password">Пароль</label>
      <input
        type="password"
        name="password"
        placeholder="Минимум 6 символов"
        {...register('password')}
        id="password"
      />
      {errors.password && <p>{errors.password.message}</p>}

      <label htmlFor="rpassword">Повторите пароль</label>
      <input
        type="password"
        name="rpassword"
        {...register('rpassword')}
        id="rpassword"
        placeholder="Повторите ваш пароль"
      />
      {errors.rpassword && <p>{errors.rpassword.message}</p>}

      {error && <p className="register-form__error">{error}</p>}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Регистрация...' : 'Зарегистрироваться'}
      </button>
      <Link to="/login">Уже есть аккаунт? Войти</Link>
    </form>
  );
}

export default RegisterForm;
