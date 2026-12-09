import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  ShoppingBag,
} from 'lucide-react';
import { business } from '../config/business';
import { product } from '../config/product';
import { useCart } from '../context/CartContext';
import { CheckoutFormData } from '../utils/validation';
import {
  buildWhatsAppOrderUrl,
  isPlaceholderWhatsAppNumber,
} from '../utils/whatsappOrder';
import { CartItem } from './CartItem';
import { CheckoutForm } from './CheckoutForm';
import { OrderSummary } from './OrderSummary';

type CheckoutStep = 'cart' | 'checkout' | 'review';

interface CartPageProps {
  onGoToShop: () => void;
  onGoToFarm: () => void;
}

export const CartPage: React.FC<CartPageProps> = ({ onGoToShop, onGoToFarm }) => {
  const {
    quantity,
    isEmpty,
    unitPrice,
    subtotal,
    total,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [step, setStep] = useState<CheckoutStep>('cart');
  const [customer, setCustomer] = useState<CheckoutFormData>({
    fullName: '',
    mobileNumber: '',
    deliveryAddress: '',
  });
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [confirmingClear, setConfirmingClear] = useState(false);

  const waOrder = useMemo(() => {
    if (isEmpty || !customer.fullName) return null;
    return buildWhatsAppOrderUrl({
      customerName: customer.fullName,
      customerPhone: customer.mobileNumber,
      customerAddress: customer.deliveryAddress,
      productName: product.name,
      productSize: product.size,
      quantity,
      unitPrice,
      whatsappNumber: business.whatsappNumber,
    });
  }, [isEmpty, customer, quantity, unitPrice]);

  const placeholderNumberActive = isPlaceholderWhatsAppNumber(business.whatsappNumber);

  const handleCopyMessage = async () => {
    if (!waOrder) return;
    try {
      await navigator.clipboard.writeText(waOrder.message);
      setCopiedMessage(true);
      window.setTimeout(() => setCopiedMessage(false), 2400);
    } catch {
      // Fallback ignored if clipboard permissions are restricted
    }
  };

  const handleConfirmClearCart = () => {
    clearCart();
    setConfirmingClear(false);
    setWhatsappOpened(false);
    setStep('cart');
  };

  if (isEmpty) {
    return (
      <main className="min-h-screen bg-[#F7F4EE] text-[#1A1D1A] pt-24 pb-20 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <div className="rounded-xl bg-[#FBF9F4] border border-[#DDD6C8] p-10 sm:p-14 text-center space-y-5">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#EFECE4] border border-[#DDD6C8] flex items-center justify-center text-[#1D3B2A]">
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A1D1A]">
              Your cart is empty
            </h1>
            <p className="text-sm text-[#5C615A] max-w-md mx-auto leading-relaxed">
              Add our single-origin {product.name} ({product.size}) to begin a quick WhatsApp order directly from the farm.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={onGoToShop}
                className="px-6 py-3 rounded-lg bg-[#1D3B2A] hover:bg-[#142A1E] text-[#FBF8F1] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Shop {product.name} ({product.size})
              </button>
              <button
                type="button"
                onClick={onGoToFarm}
                className="px-6 py-3 rounded-lg border border-[#CFC7B7] text-sm font-medium text-[#1A1D1A] hover:bg-[#EFECE4] transition-colors cursor-pointer whitespace-nowrap"
              >
                Explore 3D Farm
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F4EE] text-[#1A1D1A] pt-24 pb-20 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top breadcrumb & quiet step indicator */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DDD6C8] pb-5">
          <button
            type="button"
            onClick={onGoToShop}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#5C615A] hover:text-[#1D3B2A] transition-colors cursor-pointer whitespace-nowrap self-start"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Continue Shopping</span>
          </button>

          <div className="flex items-center gap-2.5 text-xs font-medium text-[#5C615A]">
            <span className={step === 'cart' ? 'text-[#1D3B2A] font-semibold' : ''}>
              1. Cart
            </span>
            <span aria-hidden="true">/</span>
            <span className={step === 'checkout' ? 'text-[#1D3B2A] font-semibold' : ''}>
              2. Delivery Details
            </span>
            <span aria-hidden="true">/</span>
            <span className={step === 'review' ? 'text-[#1D3B2A] font-semibold' : ''}>
              3. WhatsApp Order
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Primary Left Column */}
          <div className="lg:col-span-7 space-y-6">
            {step === 'cart' && (
              <>
                <div className="space-y-1">
                  <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A1D1A]">
                    Your Cart
                  </h1>
                  <p className="text-sm text-[#5C615A]">
                    Review your quantity below before entering delivery details.
                  </p>
                </div>

                <CartItem
                  quantity={quantity}
                  unitPrice={unitPrice}
                  subtotal={subtotal}
                  onIncrease={increaseQuantity}
                  onDecrease={decreaseQuantity}
                  onRemove={removeFromCart}
                />
              </>
            )}

            {step === 'checkout' && (
              <CheckoutForm
                initialData={customer}
                onCancel={() => setStep('cart')}
                onValidated={(validated) => {
                  setCustomer(validated);
                  setWhatsappOpened(false);
                  setConfirmingClear(false);
                  setStep('review');
                }}
              />
            )}

            {step === 'review' && waOrder && (
              <section
                aria-label="Review WhatsApp order"
                className="rounded-xl bg-[#FBF9F4] border border-[#DDD6C8] p-6 sm:p-8 space-y-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <h1 className="font-serif text-3xl font-semibold text-[#1A1D1A]">
                      Review & Send via WhatsApp
                    </h1>
                    <p className="text-sm text-[#5C615A]">
                      Verify your delivery information and pre-filled message before opening WhatsApp.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="text-xs font-semibold text-[#1D3B2A] underline underline-offset-4 hover:text-[#B6822A] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Edit Details
                  </button>
                </div>

                {/* Verified Customer Details */}
                <div className="rounded-lg bg-[#F7F4EE] border border-[#E4DDD0] p-4 space-y-2 text-sm">
                  <p className="text-xs font-semibold text-[#5C615A]">Customer Details</p>
                  <p className="font-medium text-[#1A1D1A]">{customer.fullName}</p>
                  <p className="font-mono text-xs text-[#3E433D]">{customer.mobileNumber}</p>
                  <p className="text-[#3E433D]">{customer.deliveryAddress}</p>
                </div>

                {/* Exact Pre-Filled Message Preview */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs font-semibold text-[#5C615A]">
                      Pre-Filled WhatsApp Message Preview
                    </p>
                    <button
                      type="button"
                      onClick={handleCopyMessage}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D3B2A] hover:text-[#B6822A] cursor-pointer whitespace-nowrap"
                    >
                      {copiedMessage ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy Message</span>
                        </>
                      )}
                    </button>
                  </div>

                  <pre
                    data-testid="whatsapp-message-preview"
                    className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-[#262A25] bg-white border border-[#DDD6C8] rounded-lg p-4 max-h-60 overflow-y-auto"
                  >
                    {waOrder.message}
                  </pre>
                </div>

                {placeholderNumberActive && (
                  <div
                    role="note"
                    className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#F4EAD2] border border-[#D8BE86] text-xs text-[#594112]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Store owner setup note: Configure your international WhatsApp business number in <code className="font-mono">src/config/business.ts</code> to replace <code className="font-mono">YOUR_WHATSAPP_NUMBER</code> before going live.
                    </span>
                  </div>
                )}

                {/* Primary WhatsApp Action (mobile + desktop inline) */}
                <div className="space-y-2.5 pt-1 lg:hidden">
                  <a
                    href={waOrder.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setWhatsappOpened(true)}
                    className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#1D5E3A] hover:bg-[#164A2D] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Place Order on WhatsApp</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
                  </a>
                  <p className="text-xs text-[#5C615A] leading-relaxed text-center">
                    Please tap <strong>Send</strong> inside WhatsApp — your order is not submitted until you send the message.
                  </p>
                </div>

                {/* Honest Post-Click Instruction & Optional Explicit Cart Clear with Confirmation */}
                {whatsappOpened && (
                  <div
                    role="status"
                    className="rounded-lg bg-[#EFECE4] border border-[#CFC7B7] p-4 space-y-3"
                  >
                    <p className="text-sm font-semibold text-[#1D3B2A]">
                      Finish sending your message in WhatsApp
                    </p>
                    <p className="text-xs text-[#3E433D] leading-relaxed">
                      We have kept your cart intact in case you need to return or resend. Payment and delivery confirmation happen directly in your WhatsApp chat with {business.brandName}.
                    </p>

                    {!confirmingClear ? (
                      <button
                        type="button"
                        onClick={() => setConfirmingClear(true)}
                        className="text-xs font-semibold text-[#1D3B2A] underline underline-offset-4 hover:text-[#B6822A] cursor-pointer"
                      >
                        I have sent my order on WhatsApp — Clear Cart
                      </button>
                    ) : (
                      <div className="pt-2 border-t border-[#DDD6C8] space-y-2.5">
                        <p className="text-xs font-medium text-[#1A1D1A]">
                          Clear your cart now? Only confirm after you have tapped Send inside WhatsApp.
                        </p>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={handleConfirmClearCart}
                            className="px-4 py-2 rounded-md bg-[#1D3B2A] hover:bg-[#142A1E] text-[#FBF8F1] text-xs font-semibold cursor-pointer whitespace-nowrap"
                          >
                            Confirm Clear Cart
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmingClear(false)}
                            className="px-4 py-2 rounded-md border border-[#CFC7B7] text-xs font-medium text-[#1A1D1A] hover:bg-white cursor-pointer whitespace-nowrap"
                          >
                            Keep Cart
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}
          </div>

          {/* Persistent Right Order Summary Column */}
          <div className="lg:col-span-5">
            <OrderSummary
              quantity={quantity}
              unitPrice={unitPrice}
              subtotal={subtotal}
              total={total}
              actionSlot={
                step === 'cart' ? (
                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="w-full px-6 py-3.5 rounded-lg bg-[#1D3B2A] hover:bg-[#142A1E] text-[#FBF8F1] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Proceed to Checkout
                  </button>
                ) : step === 'review' && waOrder ? (
                  <div className="space-y-2.5">
                    <a
                      href={waOrder.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="whatsapp-order-link"
                      onClick={() => setWhatsappOpened(true)}
                      className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#1D5E3A] hover:bg-[#164A2D] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Place Order on WhatsApp</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
                    </a>
                    <p className="text-xs text-[#5C615A] leading-relaxed">
                      Opens WhatsApp mobile app or WhatsApp Web with your complete message pre-filled. Please tap <strong>Send</strong> inside WhatsApp to submit your order.
                    </p>
                  </div>
                ) : undefined
              }
            />
          </div>
        </div>
      </div>
    </main>
  );
};
