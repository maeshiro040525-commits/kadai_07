import { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';

// Home画面（home.blade.php のReact移行）。
// HomeController の Inertia::render('Home', $data) から props で受け取って表示する。
export default function Home({ facility, facilityId, yearMonth, facilities, kpis }) {

    // --- フック類は「早期returnより前・無条件」でまとめて呼ぶ（Rules of Hooks）---
    const [selFacilityId, setSelFacilityId] = useState(facilityId ?? '');
    const [selYearMonth, setSelYearMonth] = useState(yearMonth ?? '');

    // フィルタを適用する＝Inertia で同じ '/' に新しい条件で再リクエストする関数。
    //   ・第2引数 { facility_id, year_month } … サーバー(HomeController)へ送る条件。
    //     キー名(facility_id 等)は Controller の $request->query('facility_id') と一致させる。
    //   ・第3引数 { ... } … Inertia の動作オプション。
    //       preserveState  : 入力中の state を保つ（フォームの選択を消さない）
    //       preserveScroll : スクロール位置を保つ
    //       replace        : 履歴を増やさず置き換える（戻るボタンが汚れない）
    //   ・ページ全体は読み込み直さず、KPI など必要な props だけ取り直して描き替える（SPA動作）。
    //   ・保存: 適用した瞬間に localStorage へ（マウント時の誤上書きを避けるためここでやる）。
    //   ※フックではないが、下の useEffect から呼ぶので早期returnより前に置く。
    const applyFilter = (facilityId, yearMonth) => {
        localStorage.setItem('home_facility_id', facilityId);   // 選択を localStorage に保存
        localStorage.setItem('home_year_month', yearMonth);
        router.get('/', { facility_id: facilityId, year_month: yearMonth }, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    // 復元：マウント時1回だけ（[] なので最初の1回）。フックなので早期returnより前。
    useEffect(() => {
        // 素の "/"（クエリ無し）で開いた時だけ復元する（無限ループ防止のガード）
        if (window.location.search === '') {
            const savedF  = localStorage.getItem('home_facility_id');
            const savedYM = localStorage.getItem('home_year_month');
            if (savedF && savedYM) {
                setSelFacilityId(savedF);     // 入力欄の表示も保存値に合わせる
                setSelYearMonth(savedYM);
                applyFilter(savedF, savedYM); // 保存値でデータを取りに行く
            }
        }
    }, []);

    // 施設が無いときは案内だけ出して終了（早期return）← すべてのフックの後に置く
    if (!facility) {
        return (
            <div style={{ padding: '24px' }}>
                <p>施設データがまだありません。先に facilities を1件作ってください。</p>
            </div>
        );
    }

    // 人件費割合の表示文字（収入0=null なら '-'、それ以外は 値 + '%'）
    const laborCostRatioText = kpis.labor_cost_ratio === null ? '-' : kpis.labor_cost_ratio + '%';

    // 賃金 前年同月差分の表示テキスト（null は "-"、プラスは "+" を付けて増減を分かりやすく）
    const wageDiffText = kpis.wage_yoy_diff === null
        ? '-'
        : (kpis.wage_yoy_diff >= 0 ? '+' : '') + kpis.wage_yoy_diff.toLocaleString() + '円';

    const wageRateText = kpis.wage_yoy_rate === null
        ? '-'
        : (kpis.wage_yoy_rate >= 0 ? '+' : '') + kpis.wage_yoy_rate + '%';

    // 補助金 予実差分の表示テキスト（null は "-"、プラスは "+" を付ける）
    const subsidyDiffText = kpis.subsidy_diff === null
        ? '-'
        : (kpis.subsidy_diff >= 0 ? '+' : '') + kpis.subsidy_diff.toLocaleString() + '円';

    const subsidyRateText = kpis.subsidy_rate === null
        ? '-'
        : kpis.subsidy_rate + '%';

    return (
        <div style={{ padding: '24px', fontFamily: 'sans-serif' }}>
            <h1>Home</h1>

            <button onClick={() => router.post('/logout')}>
                ログアウト
            </button>
            {/* フィルタ：施設セレクトと年月ピッカー。送信は Inertia(router.get) が担うので <form> は使わない。
                （<form> のままだと Enter キーでフルリロード送信が走ってしまうため <div> にする） */}
            <div>
                <label>施設
                    {/* 施設は「1回選ぶ＝1回発火」なので、選んだ瞬間に再取得してよい */}
                    <select value={selFacilityId} onChange={(e) => {
                        const v = e.target.value;      // 今選んだ option の値
                        setSelFacilityId(v);           // state を更新（次の描画から反映）
                        applyFilter(v, selYearMonth);  // ↑はまだ反映前なので、確実な v を直接渡して即再取得
                    }}>
                        {facilities.map((f) => (
                            <option value={f.id} key={f.id}>
                                {f.name}（id: {f.id}）
                            </option>
                        ))}
                    </select>
                </label>
                <label>年月
                    <input
                        type="month"
                        value={selYearMonth}
                        onChange={(e) => {
                            const v = e.target.value;       // "2026-07"（完成値）
                            setSelYearMonth(v);
                            applyFilter(selFacilityId, v);  // 即再取得（施設と同じ思想）
                        }}
                    />
                </label>
            </div>

            {/* 選択中 */}
            <p>施設：{selFacilityId}　年月：{selYearMonth}</p>

            {/* KPIカード8枚 */}
            <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                <div>職員数：{kpis.staff_count.toLocaleString()}</div>
                <div>総支給合計：{kpis.payroll_gross_sum?.toLocaleString() ?? '-'}</div>
                <div>必要配置スロット数：{kpis.requirements_count?.toLocaleString() ?? '-'}</div>
                <div>人件費割合（今月）：{laborCostRatioText}</div>
                <div>賃金 前年同月差：{wageDiffText}（{wageRateText}）</div>
                <div>補助金 予実差（今月）：{subsidyDiffText}（達成率 {subsidyRateText}）</div>
                <div>平日 不足スロット数（今月）：{kpis.weekday_shortage_slots.toLocaleString()}コマ</div>
                <div>土曜 勤務可（今月）：{kpis.saturday_capable_total}人（保育士{kpis.saturday_capable_nursery}・その他{kpis.saturday_capable_other}）</div>
            </div>

            {/* 次に見る（テンプレートリテラル `` で変数埋め込み＝⑭で使ったやつ） */}
            <a href={`/analytics/allocation?facility_id=${selFacilityId}&year_month=${selYearMonth}`}>
                現状分析：配置（表示）
            </a>
        </div>
    );
}
