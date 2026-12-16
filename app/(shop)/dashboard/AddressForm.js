"use client";

import {
  useActionState,
  useEffect,
  useMemo,
  useRef,
  useState,
  useId,
} from "react";

import {
  MapPin,
  Map,
  Navigation,
  Hash,
  Mail,
  ArrowLeft,
  CheckCircle2,
  LoaderCircle,
  ChevronDown,
  Search,
  Check,
} from "lucide-react";

import { addAddresses } from "@/auth/auth";

import provinces from "@/data/provinces.json";
import cities from "@/data/cities.json";

const initialState = {
  success: false,
  message: "",
};

// ========================================
// NORMALIZE SEARCH
// ========================================

function normalize(value = "") {
  return String(value)
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u200c/g, " ")
    .trim()
    .toLowerCase();
}

// ========================================
// SEARCHABLE COMBOBOX
// ========================================

function SearchableCombobox({
  icon: Icon,
  placeholder,
  query,
  onQueryChange,
  options,
  selectedId,
  onSelect,
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const listId = useId();

  // Filter options
  const filteredOptions = useMemo(() => {
    const search = normalize(query);

    return options.filter((option) => normalize(option.name).includes(search));
  }, [options, query]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, []);

  // Reset active index
  useEffect(() => {
    setActiveIndex(0);
  }, [query, options]);

  // Select option
  function handleSelect(option) {
    onSelect(option);
    setOpen(false);
    setActiveIndex(0);
  }

  // Keyboard navigation
  function handleKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();

      if (!filteredOptions.length) return;

      setOpen(true);

      setActiveIndex((current) =>
        Math.min(current + 1, filteredOptions.length - 1),
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      if (!filteredOptions.length) return;

      setOpen(true);

      setActiveIndex((current) => Math.max(current - 1, 0));
    }

    if (event.key === "Enter" && open) {
      event.preventDefault();

      const option = filteredOptions[activeIndex];

      if (option) {
        handleSelect(option);
      }
    }

    if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Input */}
      <div
        className={`
          flex h-12 items-center gap-3
          rounded-xl border px-4
          transition-all duration-200
          ${
            disabled
              ? "cursor-not-allowed border-[#E6EAE6] bg-[#F0F1EF] opacity-60"
              : "border-[#E6EAE6] bg-[#F7F8F6] hover:border-[#B9C9BE] focus-within:border-brand-green focus-within:bg-white focus-within:ring-[3px] focus-within:ring-brand-green/10"
          }
        `}
      >
        <Icon size={18} strokeWidth={1.7} className="shrink-0 text-[#929C94]" />

        <input
          ref={inputRef}
          type="text"
          value={query}
          disabled={disabled}
          autoComplete="off"
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          onChange={(event) => {
            onQueryChange(event.target.value);
            setOpen(true);
            setActiveIndex(0);
          }}
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          aria-controls={listId}
          aria-activedescendant={
            open && filteredOptions[activeIndex]
              ? `${listId}-${activeIndex}`
              : undefined
          }
          className="
            min-w-0 flex-1
            bg-transparent
            text-base text-[#202923]
            outline-none
            placeholder:text-[#A5ADA6]
            disabled:cursor-not-allowed
          "
        />

        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            if (open) {
              setOpen(false);
            } else {
              setOpen(true);
              inputRef.current?.focus();
            }
          }}
          className="
            shrink-0 text-[#929C94]
            transition hover:text-brand-green
            disabled:cursor-not-allowed
          "
          aria-label="نمایش گزینه‌ها"
          aria-expanded={open}
          tabIndex={-1}
        >
          <ChevronDown
            size={18}
            className={`transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      {/* Dropdown */}
      {open && !disabled && (
        <div
          className="
            absolute right-0 top-full z-[60]
            mt-2 w-full
            overflow-hidden rounded-xl
            border border-[#E6EAE6]
            bg-white shadow-xl shadow-black/5
          "
        >
          <div
            id={listId}
            role="listbox"
            className="max-h-56 overflow-y-auto overscroll-contain p-2"
            style={{
              WebkitOverflowScrolling: "touch",
            }}
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => {
                const selected = selectedId === option.id;
                const active = activeIndex === index;

                return (
                  <button
                    key={option.id}
                    id={`${listId}-${index}`}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => handleSelect(option)}
                    className={`
                      flex w-full items-center justify-between
                      rounded-lg px-3 py-3
                      text-right text-sm
                      transition-colors
                      ${
                        active || selected
                          ? "bg-[#EDF3ED] text-brand-green"
                          : "text-[#343D36] hover:bg-[#F7F8F6]"
                      }
                    `}
                  >
                    <span>{option.name}</span>

                    {selected && (
                      <Check size={17} className="text-brand-green" />
                    )}
                  </button>
                );
              })
            ) : (
              <div className="flex flex-col items-center gap-2 py-7 text-center">
                <Search size={20} className="text-[#A5ADA6]" />

                <p className="text-xs text-[#929B93]">نتیجه‌ای پیدا نشد.</p>
              </div>
            )}
          </div>

          <div className="border-t border-[#EDF0ED] px-3 py-2">
            <p className="text-[10px] text-[#A0A8A0]">
              {filteredOptions.length} گزینه
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// ========================================
// ADDRESS FORM
// ========================================

export default function AddressForm({ onSuccess, userId }) {
  const [state, formAction, pending] = useActionState(
    addAddresses,
    initialState,
  );

  // Province
  const [provinceQuery, setProvinceQuery] = useState("");
  const [selectedProvince, setSelectedProvince] = useState(null);

  // City
  const [cityQuery, setCityQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState(null);

  // Cities of selected province
  const filteredCities = useMemo(() => {
    if (!selectedProvince) return [];

    return cities.filter(
      (city) => Number(city.province_id) === Number(selectedProvince.id),
    );
  }, [selectedProvince]);

  // Province selection
  function handleProvinceSelect(province) {
    setSelectedProvince(province);
    setProvinceQuery(province.name);

    setSelectedCity(null);
    setCityQuery("");
  }

  // Province search
  function handleProvinceSearch(value) {
    setProvinceQuery(value);
    setSelectedProvince(null);

    setSelectedCity(null);
    setCityQuery("");
  }

  // City selection
  function handleCitySelect(city) {
    setSelectedCity(city);
    setCityQuery(city.name);
  }

  // City search
  function handleCitySearch(value) {
    setCityQuery(value);
    setSelectedCity(null);
  }

  // Success handler
  useEffect(() => {
    if (state.success) {
      onSuccess?.();
    }
  }, [state.success, onSuccess]);

  // Validate selected city
  const validCity =
    selectedCity &&
    filteredCities.some((city) => Number(city.id) === Number(selectedCity.id));

  return (
    <div className="w-full">
      <form action={formAction} className="space-y-6">
        {/* Hidden values */}
        <input
          type="hidden"
          name="province"
          value={selectedProvince?.name || ""}
        />

        <input type="hidden" name="city" value={selectedCity?.name || ""} />

        {userId && <input type="hidden" name="userId" value={userId} />}

        {/* Header */}
        <div className="flex items-center gap-3 border-b border-[#EDF0ED] pb-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF0EA]">
            <MapPin size={21} strokeWidth={1.7} className="text-brand-green" />
          </div>

          <div>
            <h3 className="text-[15px] font-semibold text-[#202923]">
              اطلاعات آدرس
            </h3>

            <p className="mt-1 text-xs leading-6 text-[#929B93]">
              مشخصات محل دریافت سفارش را وارد کنید.
            </p>
          </div>
        </div>

        {/* Province & City */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
          {/* Province */}
          <div>
            <label className="mb-2.5 block text-[13px] font-medium text-[#343D36]">
              استان
            </label>

            <SearchableCombobox
              icon={Map}
              placeholder="انتخاب استان"
              options={provinces}
              query={provinceQuery}
              onQueryChange={handleProvinceSearch}
              selectedId={selectedProvince?.id}
              onSelect={handleProvinceSelect}
            />
          </div>

          {/* City */}
          <div>
            <label className="mb-2.5 block text-[13px] font-medium text-[#343D36]">
              شهر
            </label>

            <SearchableCombobox
              icon={Navigation}
              placeholder={
                selectedProvince ? "انتخاب شهر" : "ابتدا استان را انتخاب کنید"
              }
              options={filteredCities}
              query={cityQuery}
              onQueryChange={handleCitySearch}
              selectedId={selectedCity?.id}
              onSelect={handleCitySelect}
              disabled={!selectedProvince}
            />
          </div>
        </div>

        {/* Address */}
        <div>
          <label className="mb-2.5 block text-[13px] font-medium text-[#343D36]">
            نشانی دقیق
          </label>

          <textarea
            name="address"
            required
            maxLength={500}
            rows={4}
            placeholder="نام خیابان، کوچه، محله و جزئیات آدرس..."
            className="
              min-h-[120px] w-full resize-none
              rounded-xl border border-[#E6EAE6]
              bg-[#F7F8F6] p-4
              text-base leading-7 text-[#202923]
              outline-none transition-all duration-200
              placeholder:text-[#A5ADA6]
              hover:border-[#B9C9BE]
              focus:border-brand-green
              focus:bg-white
              focus:ring-[3px] focus:ring-brand-green/10
            "
          />
        </div>

        {/* Plaque & Postal Code */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
          {/* Plaque */}
          <div>
            <label className="mb-2.5 block text-[13px] font-medium text-[#343D36]">
              شماره پلاک
            </label>

            <div className="relative">
              <Hash
                size={17}
                strokeWidth={1.7}
                className="
                  pointer-events-none absolute
                  right-4 top-1/2
                  -translate-y-1/2
                  text-[#929C94]
                "
              />

              <input
                type="text"
                name="plaque"
                required
                maxLength={20}
                className="
                  h-12 w-full rounded-xl
                  border border-[#E6EAE6]
                  bg-[#F7F8F6]
                  px-4 pr-11
                  text-base text-[#202923]
                  outline-none transition-all duration-200
                  placeholder:text-[#A5ADA6]
                  hover:border-[#B9C9BE]
                  focus:border-brand-green
                  focus:bg-white
                  focus:ring-[3px] focus:ring-brand-green/10
                "
              />
            </div>
          </div>

          {/* Postal Code */}
          <div>
            <label className="mb-2.5 block text-[13px] font-medium text-[#343D36]">
              کد پستی
            </label>

            <div className="relative">
              <Mail
                size={17}
                strokeWidth={1.7}
                className="
                  pointer-events-none absolute
                  right-4 top-1/2
                  -translate-y-1/2
                  text-[#929C94]
                "
              />

              <input
                type="text"
                name="postalCode"
                required
                maxLength={10}
                minLength={10}
                inputMode="numeric"
                pattern="[0-9]{10}"
                dir="ltr"
                className="
                  h-12 w-full rounded-xl
                  border border-[#E6EAE6]
                  bg-[#F7F8F6]
                  px-4 pr-11
                  text-base tracking-widest text-[#202923]
                  outline-none transition-all duration-200
                  placeholder:text-[#A5ADA6]
                  hover:border-[#B9C9BE]
                  focus:border-brand-green
                  focus:bg-white
                  focus:ring-[3px] focus:ring-brand-green/10
                "
              />
            </div>
          </div>
        </div>

        {/* Feedback */}
        {state.message && (
          <div
            role="status"
            aria-live="polite"
            className={`
              flex items-center gap-2
              rounded-xl p-3.5 text-sm leading-6
              ${
                state.success
                  ? "bg-[#EDF5EE] text-brand-green"
                  : "bg-[#F9EEEE] text-brand-burgundy"
              }
            `}
          >
            {state.success && <CheckCircle2 size={18} className="shrink-0" />}

            <span>{state.message}</span>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={pending || !selectedProvince || !validCity}
          className="
            group flex h-[52px] w-full
            items-center justify-center gap-3
            rounded-xl bg-brand-green
            text-sm font-medium text-brand-cool-white
            transition-all duration-300
            hover:bg-brand-green-hover
            hover:shadow-lg hover:shadow-brand-green/15
            active:scale-[0.99]
            disabled:cursor-not-allowed disabled:opacity-60
          "
        >
          {pending ? (
            <>
              <LoaderCircle size={18} className="animate-spin" />
              در حال ذخیره آدرس...
            </>
          ) : (
            <>
              ثبت و ذخیره آدرس
              <ArrowLeft
                size={17}
                className="
                  transition-transform duration-300
                  group-hover:-translate-x-1
                "
              />
            </>
          )}
        </button>

        <p className="text-center text-[11px] leading-6 text-[#A0A8A0]">
          اطلاعات آدرس شما برای ارسال سفارش استفاده خواهد شد.
        </p>
      </form>
    </div>
  );
}
