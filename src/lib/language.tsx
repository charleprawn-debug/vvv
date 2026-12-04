import { useEffect } from "react";

const pairs: Record<string, string> = {
  "Ways to earn": "طرق الربح", "How it works": "كيف تعمل المنصة", "FAQ": "الأسئلة الشائعة", "Sign in": "تسجيل الدخول", "Join free": "انضم مجاناً", "Start earning free": "ابدأ الربح مجاناً", "I have an account": "لدي حساب بالفعل", "Trusted rewards platform": "منصة مكافآت موثوقة", "Turn your free time into": "حوّل وقت فراغك إلى", "real rewards.": "مكافآت حقيقية.", "Play games, answer surveys and discover new apps. One simple wallet for everything you earn.": "العب، أجب عن الاستبيانات واكتشف تطبيقات جديدة. محفظة واحدة لكل ما تكسبه.", "Secure": "آمن", "Fast credit": "إضافة سريعة", "USDT payouts": "دفعات USDT", "Wallet balance": "رصيد المحفظة", "Curated opportunities": "فرص مختارة بعناية", "Secure account": "حساب آمن", "One simple wallet": "محفظة واحدة بسيطة", "No card required": "لا تحتاج إلى بطاقة",
  "Simple choices. Clear rewards.": "خيارات بسيطة. مكافآت واضحة.", "Choose what fits your day. Every opportunity is presented clearly before you start.": "اختر ما يناسب يومك. كل فرصة موضحة لك قبل أن تبدأ.", "Play games": "العب واربح", "Answer surveys": "أجب عن الاستبيانات", "Try new apps": "جرّب تطبيقات جديدة", "Invite friends": "ادعُ أصدقاءك", "From your first click to your first payout.": "من أول نقرة حتى أول دفعة.", "Create your account": "أنشئ حسابك", "Choose an opportunity": "اختر فرصة", "Withdraw your rewards": "اسحب مكافآتك", "Questions, answered.": "إجابات عن أسئلتك.", "Is Winzy free?": "هل استخدام Winzy مجاني؟", "How do I get paid?": "كيف أحصل على مستحقاتي؟", "Can I use Winzy on my phone?": "هل يمكنني استخدام Winzy على الهاتف؟", "Your next reward is waiting.": "مكافأتك القادمة بانتظارك.", "Create my account": "إنشاء حسابي", "Small moments. Real rewards.": "لحظات صغيرة. مكافآت حقيقية.",
  "Home": "الرئيسية", "Wallet": "المحفظة", "History": "السجل", "Cash out": "سحب الأرباح", "Earn": "اربح", "Account": "حسابي", "Admin": "الإدارة", "Sign out": "تسجيل الخروج", "Loading...": "جارٍ التحميل...", "Hi": "أهلاً", "Your balance": "رصيدك", "Wallet overview": "نظرة عامة على المحفظة", "Available balance": "الرصيد المتاح", "Total earned": "إجمالي الأرباح", "Pending withdrawals": "السحوبات المعلقة", "Withdraw now": "اسحب الآن", "Earn now": "اربح الآن", "Your opportunities": "فرصك", "Earn your way": "اربح بالطريقة التي تناسبك", "View all": "عرض الكل", "Choose an opportunity to begin": "اختر فرصة للبدء", "Browse opportunities": "تصفح الفرص", "Your earning space": "مساحتك للربح", "Open": "فتح",
  "Your options": "خياراتك", "Pick a platform": "اختر منصة", "No platforms yet": "لا توجد منصات بعد", "Check back soon.": "عد إلينا قريباً.", "Ready for you": "جاهزة لك", "Coming soon": "قريباً", "Secure session": "جلسة آمنة", "Open full view": "فتح العرض الكامل", "Selected platform · Live": "المنصة المحددة · متصلة", "Select a platform to begin": "اختر منصة للبدء",
  "Activity": "النشاط", "Every reward, in one place": "كل المكافآت في مكان واحد", "Track what came in and what went out.": "تابع ما دخل إلى حسابك وما خرج منه.", "History of your earnings and withdrawals.": "سجل أرباحك وسحوباتك.", "Transactions": "المعاملات", "Date": "التاريخ", "Type": "النوع", "Description": "الوصف", "Status": "الحالة", "Amount (USDT)": "المبلغ (USDT)", "All Types": "كل الأنواع", "Earnings": "أرباح", "Withdrawals": "سحوبات", "Adjustments": "تعديلات", "Refunds": "مبالغ مستردة", "Filter by type": "تصفية حسب النوع",
  "Withdraw your earnings": "اسحب أرباحك", "Send your balance to the method you prefer.": "أرسل رصيدك إلى طريقة الدفع التي تفضلها.", "Withdraw Funds": "سحب الأموال", "Transfer your balance to your preferred payment method.": "حوّل رصيدك إلى طريقة الدفع المفضلة لديك.", "Request Withdrawal": "طلب سحب", "Minimum withdrawal: $1": "الحد الأدنى للسحب: 1$", "Available": "المتاح", "Payment Method": "طريقة الدفع", "Select method": "اختر الطريقة", "Wallet Address": "عنوان المحفظة", "Phone Number": "رقم الهاتف", "Email Address": "البريد الإلكتروني", "Withdraw Now": "سحب الآن", "Withdrawal History": "سجل السحوبات", "No withdrawals yet.": "لا توجد سحوبات بعد.", "Withdrawal Requested": "تم طلب السحب", "Your request is being processed.": "جارٍ معالجة طلبك.", "Amount": "المبلغ", "Method": "الطريقة", "Network / Wallet": "الشبكة / المحفظة",
  "Welcome back": "مرحباً بعودتك", "Sign in to keep earning.": "سجّل الدخول لمتابعة الربح.", "Create a free account": "إنشاء حساب مجاني", "Email": "البريد الإلكتروني", "Email or name": "الإيميل أو الاسم", "Name": "الاسم", "Your name": "اسمك", "Password": "كلمة المرور", "Sign In": "تسجيل الدخول", "Forgot password?": "هل نسيت كلمة المرور؟", "Forgot Password?": "هل نسيت كلمة المرور؟", "New to Winzy?": "جديد على Winzy؟", "Create Free Account": "إنشاء حساب مجاني", "Already a member?": "لديك حساب بالفعل؟", "Reset Password": "إعادة تعيين كلمة المرور", "New Password": "كلمة المرور الجديدة", "Confirm Password": "تأكيد كلمة المرور", "Take me home": "العودة للرئيسية",
  "Your profile": "ملفك الشخصي", "Update your details and keep your account secure.": "حدّث بياناتك وحافظ على أمان حسابك.", "Settings": "الإعدادات", "Manage your account preferences.": "إدارة تفضيلات حسابك.", "Profile Information": "معلومات الملف الشخصي", "Email (Read Only)": "الإيميل (للقراءة فقط)", "Username": "الاسم", "Save Profile": "حفظ الملف الشخصي", "Change Password": "تغيير كلمة المرور", "CURRENT PASSWORD": "كلمة المرور الحالية", "Current Password": "كلمة المرور الحالية", "CONFIRM NEW PASSWORD": "تأكيد كلمة المرور الجديدة", "Update Password": "تحديث كلمة المرور", "Password changed successfully": "تم تغيير كلمة المرور بنجاح", "Profile updated successfully": "تم تحديث الملف الشخصي بنجاح",
  "Available to withdraw when you reach the minimum.": "متاح للسحب عند الوصول إلى الحد الأدنى.", "Withdraw": "سحب", "No transactions found.": "لا توجد معاملات.", "Showing": "عرض", "to": "حتى", "of": "من", "cashed out": "سحب",
  "Overview": "نظرة عامة", "Users": "المستخدمون", "Offerwalls": "المنصات", "Admins": "المديرون", "Verif. Codes": "رموز التحقق", "Admin Panel": "لوحة الإدارة", "User Management": "إدارة المستخدمين", "Search username or email...": "ابحث باسم المستخدم أو البريد الإلكتروني...", "Actions": "الإجراءات", "Previous": "السابق", "Next": "التالي", "No users found.": "لم يتم العثور على مستخدمين.", "Pending Verifications": "عمليات التحقق المعلقة", "Filter status": "تصفية الحالة", "All": "الكل", "Pending": "معلق", "Approved": "مقبول", "Paid": "مدفوع", "Rejected": "مرفوض", "Save": "حفظ", "Update": "تحديث", "User ID": "معرّف المستخدم", "Role": "الصلاحية", "System-wide metrics and performance analytics.": "مؤشرات النظام وتحليلات الأداء.", "Total Users": "إجمالي المستخدمين", "System Balance": "رصيد النظام", "Total Withdrawn": "إجمالي المسحوبات", "Pending Withdrawals": "السحوبات المعلقة", "Active Platforms": "المنصات النشطة", "No admins found.": "لم يتم العثور على مديرين.", "No withdrawals found.": "لم يتم العثور على سحوبات.", "Copy Code": "نسخ الرمز", "Copied!": "تم النسخ!", "Expired": "منتهي الصلاحية", "Transaction Hash": "معرّف المعاملة", "Admin Note": "ملاحظة المدير", "Email sent": "تم إرسال الإيميل", "Login failed": "فشل تسجيل الدخول", "Registration failed": "فشل إنشاء الحساب", "An error occurred": "حدث خطأ", "Error": "خطأ", "Failed": "فشل", "Updated": "تم التحديث"
};
const reverse: Record<string, string> = Object.fromEntries(Object.entries(pairs).map(([en, ar]) => [ar, en]));

function translateDom(language: "ar" | "en") {
  const dictionary = language === "ar" ? pairs : reverse;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  for (const node of nodes) {
    const value = node.nodeValue ?? "";
    const trimmed = value.trim();
    if (!trimmed || node.parentElement?.closest("script,style,textarea,input")) continue;
    const translated = dictionary[trimmed];
    if (translated) node.nodeValue = value.replace(trimmed, translated);
  }
}

export function LanguageBridge() {
  useEffect(() => {
    let translating = false;
    const applyDom = (language: "ar" | "en") => {
      if (translating) return;
      translating = true;
      translateDom(language);
      translating = false;
    };
    const apply = () => {
      const language = (localStorage.getItem("winzy-language") as "ar" | "en") || "ar";
      document.documentElement.lang = language;
      document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
      applyDom(language);
    };
    apply();
    const observer = new MutationObserver(() => applyDom(((localStorage.getItem("winzy-language") as "ar" | "en") || "ar")));
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("winzy-language-change", apply);
    return () => { observer.disconnect(); window.removeEventListener("winzy-language-change", apply); };
  }, []);
  return null;
}
