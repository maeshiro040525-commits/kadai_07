<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

// ログイン状態（セッション）を1つのリソースと見立てるコントローラ。
// create=画面を出す / store=ログイン状態を作る（照合） / destroy=ログイン状態を消す（ログアウト）。
class LoginController extends Controller
{
    // GET /login: ログイン画面（resources/js/Pages/Auth/Login.jsx）を返すだけの係。
    public function create()
    {
        return Inertia::render('Auth/Login');
    }

    // POST /login: 照合の本体。引数の LoginRequest 型宣言で入口バリデーションが自動発動＝ここには検査合格者しか来ない。
    public function store(LoginRequest $request)
    {
        // $credentials の中身 = ['email' => 'test@example.com', 'password' => 'password']（平文はこの瞬間だけ）
        $credentials = $request->only('email', 'password');

        // attempt = ①emailでSELECT（passwordはWHEREに入れない）②Hash::check(=password_verify)③OKならセッション記録
        if (Auth::attempt($credentials)) {
            // 超大事のやつ: ログイン前後でセッションIDを作り直す（session_regenerate_id(true)相当・成りすまし防止）
            $request->session()->regenerate();

            // 門番に弾かれてログインに来た人は元の目的地へ、直接来た人はHome('/')へ
            return redirect()->intended('/');
        } else {
            // 返却答案に1枚追加 → Login.jsx の errors.email（メール欄の下）に表示される。
            // どちらが違うか教えない曖昧文言＝「このメールは存在する」というヒントを攻撃者に与えないため。
            return back()->withErrors(['email' => 'メールアドレスまたはパスワードが違います']);
        }
    }

    // POST /logout: 退場の3点セット＝①ログアウト②セッション破棄③CSRF合言葉の作り直し→ログイン画面へ。
    public function destroy(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/login');
    }
}
