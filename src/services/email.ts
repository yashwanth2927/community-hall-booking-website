interface BookingDetailsEmail {
  email: string;
  name: string;
  address: string;
}

const EMAILJS_SEND_URL = 'https://api.emailjs.com/api/v1.0/email/send';

export async function sendBookingDetailsEmail({ email, name, address }: BookingDetailsEmail) {
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
  const safeEmail = email.trim();
  const safeName = name.trim();
  const safeAddress = address.trim();

  if (
    safeName.length < 1 ||
    safeName.length > 120 ||
    safeAddress.length < 1 ||
    safeAddress.length > 300 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(safeEmail) ||
    safeEmail.length > 254
  ) {
    throw new Error('Please provide a valid name, email address, and address.');
  }

  if (!serviceId || !templateId || !publicKey) {
    throw new Error(
      'EmailJS is not configured. Set VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, and VITE_EMAILJS_PUBLIC_KEY in .env.'
    );
  }

  const response = await fetch(EMAILJS_SEND_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: serviceId,
      template_id: templateId,
      user_id: publicKey,
      template_params: {
        from_name: safeName,
        from_email: safeEmail,
        reply_to: safeEmail,
        customer_name: safeName,
        customer_email: safeEmail,
        customer_address: safeAddress,
        message: `New booking contact details\nName: ${safeName}\nEmail: ${safeEmail}\nAddress: ${safeAddress}`,
      },
    }),
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(details || `EmailJS could not send the booking details (${response.status}).`);
  }
}
