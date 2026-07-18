import { useForm } from '@inertiajs/react';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({ email: '', password: '' });

    // 送信＝ブラウザの標準送信(ページ丸ごと遷移)を止めて、Inertiaに任せる
    const submit = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <form onSubmit={submit}>
            <input
                type="email"
                value={data.email}
                onChange={(e) => setData('email', e.target.value)}
            />
            {errors.email && <p>{errors.email}</p>}
            <input
                type="password"
                value={data.password}
                onChange={(e) => setData('password', e.target.value)}
            />
            {errors.password && <p>{errors.password}</p>}
            <button type="submit" disabled={processing}>ログイン</button>
        </form>
    );
}