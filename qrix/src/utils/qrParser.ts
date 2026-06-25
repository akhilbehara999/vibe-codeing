export const parseWiFi = (content: string) => {
  if (!content.startsWith('WIFI:')) return null;

  const type = content.match(/T:([^;]+)/)?.[1];
  const ssid = content.match(/S:([^;]+)/)?.[1];
  const password = content.match(/P:([^;]+)/)?.[1];
  const hidden = content.match(/H:([^;]+)/)?.[1] === 'true';

  if (ssid) {
    return { type, ssid, password, hidden };
  }
  return null;
};

export const unwrapQRContent = (content: string): string => {
  if (content.startsWith('https://qr-qrix.netlify.app/')) {
    try {
      const url = new URL(content);
      const encodedData = url.searchParams.get('data');
      if (encodedData) {
        return decodeURIComponent(escape(atob(encodedData)));
      }
    } catch (e) {
      console.error("Failed to unwrap QR content", e);
    }
  }
  return content;
};

export const identifyType = (text: string): any => {
  if (text.startsWith('http://') || text.startsWith('https://')) return 'url';
  if (text.startsWith('mailto:')) return 'email';
  if (text.startsWith('WIFI:')) return 'wifi';
  if (text.startsWith('BEGIN:VCARD')) return 'vcard';
  if (text.startsWith('geo:')) return 'geo';
  if (text.includes('"type":"split_bill"')) return 'split_bill';
  return 'text';
};

export const parseMailto = (content: string) => {
  if (!content.startsWith('mailto:')) return null;

  const parts = content.replace('mailto:', '').split('?');
  const email = parts[0];
  const query = parts[1];

  let subject = null;
  let body = null;

  if (query) {
    const params = new URLSearchParams(query);
    subject = params.get('subject');
    body = params.get('body');
  }

  return { email, subject, body };
};

export const parseVCard = (content: string) => {
  if (!content.includes('BEGIN:VCARD')) return null;

  // Use more robust regex to handle various vCard formats and case sensitivity
  const name = content.match(/FN:(.*)/i)?.[1]?.trim() ||
               content.match(/N:(.*)/i)?.[1]?.split(';').filter(Boolean).reverse().join(' ').trim();

  const tel = content.match(/TEL(?:;[^:]*)?:(.*)/i)?.[1]?.trim();
  const email = content.match(/EMAIL(?:;[^:]*)?:(.*)/i)?.[1]?.trim();
  const title = content.match(/TITLE:(.*)/i)?.[1]?.trim();
  const org = content.match(/ORG:(.*)/i)?.[1]?.trim();
  const url = content.match(/URL(?:;[^:]*)?:(.*)/i)?.[1]?.trim();

  if (name || tel || email || title || org || url) {
    return { name, tel, email, title, org, url };
  }
  return null;
};
