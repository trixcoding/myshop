const categories = [
  {
    id: 1,
    title: "کتونی/کفش",
    image: "1.jpg",
    shape: "shape-one",
  },
  {
    id: 2,
    title: "شلوار",
    image: "2.jpg",
    shape: "shape-two",
  },
  {
    id: 3,
    title: "شلوارک",
    image: "3.jpg",
    shape: "shape-three",
  },
  {
    id: 4,
    title: "اکسسوری",
    image: "4.jpg",
    shape: "shape-four",
  },

  {
    id: 6,
    title: "دورس/هودی",
    image: "1.jpg",
    shape: "shape-one",
  },
  {
    id: 7,
    title: "کاپشن",
    image: "2.jpg",
    shape: "shape-two",
  },
  {
    id: 8,
    title: "بافت",
    image: "3.jpg",
    shape: "shape-three",
  },
  {
    id: 9,
    title: "تیشرت",
    image: "4.jpg",
    shape: "shape-four",
  },
];

export default function Categories() {
  return (
    <section className="mx-auto grid max-w-7xl grid-cols-2 gap-5 p-5 sm:grid-cols-3 lg:grid-cols-4">
      {categories.map((category) => (
        <div
          key={category.id}
          className={`category-shape ${category.shape} group relative aspect-[4/5] overflow-hidden`}
        >
          {/* Background Image */}
          <img
            src={category.image}
            alt={category.title}
            className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
          />

          {/* Overlay */}
          <div className="absolute inset-0 bg-black/20 transition group-hover:bg-black/35" />

          {/* Glass Button */}
          <div className="absolute inset-x-0 bottom-6 z-10 flex justify-center">
            <button className="rounded-full border border-white/40 bg-white/5 px-7 py-3 text-sm font-medium text-white shadow-lg backdrop-blur-xl transition hover:bg-white/35">
              {category.title}
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}
