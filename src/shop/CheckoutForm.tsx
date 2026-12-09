import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  CheckoutFormData,
  CheckoutValidationErrors,
  validateCheckoutForm,
} from '../utils/validation';

interface CheckoutFormProps {
  initialData: CheckoutFormData;
  onCancel: () => void;
  onValidated: (validatedData: CheckoutFormData) => void;
}

export const CheckoutForm: React.FC<CheckoutFormProps> = ({
  initialData,
  onCancel,
  onValidated,
}) => {
  const [formData, setFormData] = useState<CheckoutFormData>(initialData);
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);

  const handleFieldChange = (field: keyof CheckoutFormData, value: string) => {
    const next = { ...formData, [field]: value };
    setFormData(next);
    if (submittedOnce) {
      const result = validateCheckoutForm(next);
      setErrors(result.errors);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmittedOnce(true);
    const result = validateCheckoutForm(formData);
    setErrors(result.errors);
    if (!result.isValid) return;

    onValidated({
      fullName: formData.fullName.trim(),
      mobileNumber: result.normalizedPhone,
      deliveryAddress: formData.deliveryAddress.trim(),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Customer delivery details"
      className="rounded-xl bg-[#FBF9F4] border border-[#DDD6C8] p-6 sm:p-8 space-y-6"
    >
      <div className="space-y-1">
        <h2 className="font-serif text-3xl font-semibold text-[#1A1D1A]">
          Delivery Details
        </h2>
        <p className="text-sm text-[#5C615A]">
          No account required. Enter your contact and delivery address to review your WhatsApp order.
        </p>
      </div>

      {/* 1. Full Name */}
      <div className="space-y-1.5">
        <label
          htmlFor="checkout-full-name"
          className="block text-sm font-medium text-[#1A1D1A]"
        >
          Full Name <span className="text-[#8E3529]">*</span>
        </label>
        <input
          id="checkout-full-name"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          value={formData.fullName}
          onChange={(e) => handleFieldChange('fullName', e.target.value)}
          placeholder="e.g. Aarav Patel"
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? 'error-full-name' : undefined}
          className={`w-full px-4 py-3 rounded-lg bg-white border text-sm text-[#1A1D1A] placeholder:text-[#969186] focus:outline-none focus:ring-2 focus:ring-[#1D3B2A]/25 ${
            errors.fullName ? 'border-[#A63A2B]' : 'border-[#CFC7B7] focus:border-[#1D3B2A]'
          }`}
        />
        {errors.fullName && (
          <p id="error-full-name" role="alert" className="text-xs font-medium text-[#8E3529]">
            {errors.fullName}
          </p>
        )}
      </div>

      {/* 2. Mobile Number */}
      <div className="space-y-1.5">
        <label
          htmlFor="checkout-mobile"
          className="block text-sm font-medium text-[#1A1D1A]"
        >
          Mobile Number <span className="text-[#8E3529]">*</span>
        </label>
        <input
          id="checkout-mobile"
          name="mobileNumber"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          value={formData.mobileNumber}
          onChange={(e) => handleFieldChange('mobileNumber', e.target.value)}
          placeholder="e.g. +91 98765 43210 or 9876543210"
          aria-invalid={Boolean(errors.mobileNumber)}
          aria-describedby={errors.mobileNumber ? 'error-mobile' : 'hint-mobile'}
          className={`w-full px-4 py-3 rounded-lg bg-white border text-sm text-[#1A1D1A] placeholder:text-[#969186] focus:outline-none focus:ring-2 focus:ring-[#1D3B2A]/25 ${
            errors.mobileNumber ? 'border-[#A63A2B]' : 'border-[#CFC7B7] focus:border-[#1D3B2A]'
          }`}
        />
        {errors.mobileNumber ? (
          <p id="error-mobile" role="alert" className="text-xs font-medium text-[#8E3529]">
            {errors.mobileNumber}
          </p>
        ) : (
          <p id="hint-mobile" className="text-xs text-[#5C615A]">
            Supports 10-digit Indian mobile numbers (with or without +91).
          </p>
        )}
      </div>

      {/* 3. Complete Delivery Address */}
      <div className="space-y-1.5">
        <label
          htmlFor="checkout-address"
          className="block text-sm font-medium text-[#1A1D1A]"
        >
          Complete Delivery Address <span className="text-[#8E3529]">*</span>
        </label>
        <textarea
          id="checkout-address"
          name="deliveryAddress"
          rows={3}
          autoComplete="street-address"
          required
          value={formData.deliveryAddress}
          onChange={(e) => handleFieldChange('deliveryAddress', e.target.value)}
          placeholder="House/Flat No., Street, Landmark, City, State & PIN Code"
          aria-invalid={Boolean(errors.deliveryAddress)}
          aria-describedby={errors.deliveryAddress ? 'error-address' : undefined}
          className={`w-full px-4 py-3 rounded-lg bg-white border text-sm text-[#1A1D1A] placeholder:text-[#969186] focus:outline-none focus:ring-2 focus:ring-[#1D3B2A]/25 resize-y ${
            errors.deliveryAddress ? 'border-[#A63A2B]' : 'border-[#CFC7B7] focus:border-[#1D3B2A]'
          }`}
        />
        {errors.deliveryAddress && (
          <p id="error-address" role="alert" className="text-xs font-medium text-[#8E3529]">
            {errors.deliveryAddress}
          </p>
        )}
      </div>

      <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-[#CFC7B7] text-sm font-medium text-[#1A1D1A] hover:bg-[#EFECE4] transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Cart</span>
        </button>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#1D3B2A] hover:bg-[#142A1E] text-[#FBF8F1] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>Review Order for WhatsApp</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
};
