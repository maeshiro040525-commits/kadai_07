<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class LoginRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        // ログインの入口は「空でない・メールの形」だけ検査する。
        // パスワードの強度(min:8等)は登録・変更画面の入口の仕事＝ここには書かない（入口で絞る原則）。
        // 正しいかどうかの照合は LoginController の Auth::attempt が担当。
        return [
            'email' => ['required', 'email'],
            'password' => ['required'],
        ];
    }

    public function messages(): array
    {
        // 標準の英語文言を日本語にする対応表。キー＝「項目名.ルール名」で rules() と1対1。
        // キーが rules() とズレても エラーにならず黙って英語に戻るので注意（学び156）。
        return [
            'email.required' => 'メールアドレスを入力してください',
            'email.email' => 'メールアドレスの形式が正しくありません',
            'password.required' => 'パスワードを入力してください',
        ];
    }

}
