import React from 'react';

interface EntryPortalProps {
  onEnterGrammarRoom: () => void;
  onEnterImageRoom: () => void;
}

export const EntryPortal: React.FC<EntryPortalProps> = ({
  onEnterGrammarRoom,
  onEnterImageRoom,
}) => {
  return (
    <section id="entryPortal" className="portal-section" aria-label="بوابة الدخول للغرف التعليمية">
      <div className="portal-intro">
        <h2>اختر غرفة التعلّم المناسبة لهدفك الآن</h2>
        <p>
          بيئة محلية بالكامل داخل المتصفح — اختر بين التأسيس البصري للقاعدة من الصفر، أو شرح
          صفحة كتاب وتمارين مرفقة بصورتها خطوة بخطوة.
        </p>
      </div>

      <div className="portal-grid">
        <button
          type="button"
          className="board-card portal-card"
          onClick={onEnterGrammarRoom}
        >
          <div>
            <div className="portal-icon-box portal-icon-emerald" aria-hidden="true" style={{ borderRadius: '12px' }}>
              🧱
            </div>
            <h3
              style={{
                fontSize: '1.42rem',
                fontWeight: 800,
                color: '#fff',
                marginBottom: '6px',
              }}
            >
              غرفة القواعد
            </h3>
            <p
              className="ar-badge-font"
              style={{
                fontSize: '0.96rem',
                color: 'var(--emerald-light)',
                fontWeight: 700,
                marginBottom: '10px',
              }}
            >
              اكتب اسم القاعدة بنفسك أو اطرح معضلتك النحوية
            </p>
            <p style={{ fontSize: '0.94rem', color: 'var(--text-primary)', opacity: 0.9 }}>
              سبورة بصرية مركّزة تفكك القاعدة من جذورها عبر 5 شرائح متسلسلة: الفكرة الأساسية
              والمنطق، التشجير البصري، تحليل الجملة بالأسهم، الأمثلة والأخطاء، والاختبار التفاعلي.
            </p>
            <ul className="portal-features">
              <li>
                <span aria-hidden="true">✦</span>
                <span>تلوين دلالي ثابت للأركان مع نطق صوتي لكل جملة ومثال</span>
              </li>
              <li>
                <span aria-hidden="true">✦</span>
                <span>تطبيق متدرج ووضع سبورة صافي للعرض وحفظ محلي في مكتبتك</span>
              </li>
            </ul>
          </div>

          <div className="portal-cta-row" style={{ color: 'var(--emerald-light)' }}>
            <span>الدخول إلى غرفة القواعد</span>
            <span aria-hidden="true">⬅️</span>
          </div>
        </button>

        <button
          type="button"
          className="board-card portal-card portal-card-image"
          onClick={onEnterImageRoom}
        >
          <div>
            <div className="portal-icon-box portal-icon-sky" aria-hidden="true">
              🖼️
            </div>
            <h3
              style={{
                fontSize: '1.42rem',
                fontWeight: 800,
                color: '#fff',
                marginBottom: '6px',
              }}
            >
              غرفة صورة وقاعدة
            </h3>
            <p
              className="ar-badge-font"
              style={{
                fontSize: '0.96rem',
                color: '#7dd3fc',
                fontWeight: 700,
                marginBottom: '10px',
              }}
            >
              اشرح صفحة كتاب أو ورقة عمل أو تمرين
            </p>
            <p style={{ fontSize: '0.94rem', color: 'var(--text-primary)', opacity: 0.9 }}>
              مساحة تفاعلية بعمودين: ارفع صورة الصفحة محلياً مع أدوات تدوير وتباين وسطوع وتكبير،
              وتابع الشرح المرافق لها بطاقةً تلو الأخرى مع تفريغ النص الإنجليزي وحل التمارين.
            </p>
            <ul className="portal-features">
              <li>
                <span aria-hidden="true">✦</span>
                <span>جسر تأسيسي ذكي يربطك مباشرة بالقاعدة الأم عند الحاجة</span>
              </li>
              <li>
                <span aria-hidden="true">✦</span>
                <span>نطق صوتي للنص الإنجليزي الصافي وكشف تفاعلي لإجابات التمارين</span>
              </li>
            </ul>
          </div>

          <div className="portal-cta-row" style={{ color: '#7dd3fc' }}>
            <span>الدخول إلى غرفة صورة وقاعدة</span>
            <span aria-hidden="true">⬅️</span>
          </div>
        </button>
      </div>
    </section>
  );
};
