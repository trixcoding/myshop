import Slider from "./Slider";
import Accordion from "./Accordion";

export default async function ProductPage({ params }) {
  const { slug } = await params;

  const images = [
    { id: 1, src: "/1.jpg", alt: "Black Hoodie" },
    { id: 2, src: "/2.jpg", alt: "White Hoodie" },
    { id: 3, src: "/3.jpg", alt: "Oversize Hoodie" },
    { id: 4, src: "/4.jpg", alt: "Oversize Puffer" },
    { id: 5, src: "/hero.jpg", alt: "Oversize Puffer" },
  ];

  return (
    <main className="min-h-screen px-6 py-10" dir="rtl">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Product Images */}
        <section className="h-[80vh] min-w-0">
          <Slider images={images} />
        </section>

        {/* Product Information */}
        <section className="flex flex-col gap-6">
          <div>
            <h1 className="mt-10 text-3xl font-semibold sm:mt-3">
              Oversize Black Hoodie
            </h1>

            <p className="mt-3 text-gray-500">
              هودی اورسایز با پارچه باکیفیت و طراحی مینیمال.
            </p>
          </div>

          {/* Price */}
          <div className="text-2xl font-semibold">۲,۵۰۰,۰۰۰ تومان</div>

          {/* Size Selection */}
          <div>
            <h3 className="mb-3 font-medium">انتخاب سایز</h3>

            <div className="flex gap-3">
              {["M", "L", "XL", "XXL"].map((size) => (
                <button
                  key={size}
                  className="h-10 w-10 rounded-lg border font-light transition-colors hover:border-black"
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Product Accordions */}
          <div>
            <Accordion title="جزئیات محصول">
              <ul className="space-y-2">
                <li>جنس پارچه: دورس سه‌نخ پنبه سوپر (۱۰۰٪ کتان ضخیم و گرم)</li>

                <li>
                  قواره (Fit): اورسایز با سرشانه‌های افتاده (Drop Shoulder)
                </li>

                <li>جزئیات دوخت: کشباف کبریتی ضخیم در سرآستین و کمر</li>

                <li>نحوه شستشو: آب سرد (حداکثر ۳۰ درجه) به صورت پشت‌ورو</li>
              </ul>
            </Accordion>

            <Accordion title="راهنمای سایز">
              <p>
                برای انتخاب سایز مناسب، اندازه‌های محصول را با جدول سایزبندی
                مقایسه کنید.
              </p>
            </Accordion>

            <Accordion title="شرایط نگهداری">
              <ul className="space-y-2">
                <li>از سفیدکننده استفاده نکنید.</li>
                <li>از شستشو با آب داغ خودداری کنید.</li>
                <li>از خشک‌کن با حرارت بالا استفاده نکنید.</li>
              </ul>
            </Accordion>
          </div>

          {/* Add to Cart */}
          <button className="mx-auto w-1/2 rounded-xl bg-brand-green py-4 text-white transition-colors hover:opacity-90">
            افزودن به سبد خرید
          </button>
        </section>
      </div>
    </main>
  );
}
