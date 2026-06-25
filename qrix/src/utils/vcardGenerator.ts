import type { TapCard } from '../types';

export function generateVCard(tapCard: TapCard) {
  const {
    fullName,
    phone,
    email,
    whatsappNumber,
    instagram,
    linkedin,
    website,
    bio,
    company,
    tagline
  } = tapCard;

  let vcard = `BEGIN:VCARD
VERSION:3.0
FN:${fullName}`;

  const nameParts = fullName.trim().split(/\s+/);
  let lastName = '';
  let firstName = '';
  if (nameParts.length > 1) {
    lastName = nameParts[nameParts.length - 1];
    firstName = nameParts.slice(0, -1).join(' ');
  } else {
    firstName = nameParts[0] || '';
  }
  vcard += `\nN:${lastName};${firstName};;;`;

  if (tagline) vcard += `\nTITLE:${tagline}`;
  if (company) vcard += `\nORG:${company}`;
  if (phone) vcard += `\nTEL;TYPE=CELL,VOICE:${phone}`;
  if (email) vcard += `\nEMAIL;TYPE=internet,pref:${email}`;
  if (website) vcard += `\nURL:${website}`;
  if (linkedin) vcard += `\nURL;TYPE=LinkedIn:${linkedin}`;

  if (instagram) {
    const handle = instagram.startsWith('@') ? instagram.slice(1) : instagram;
    vcard += `\nURL;TYPE=Instagram:https://instagram.com/${handle}`;
  }

  if (whatsappNumber) {
    const clean = whatsappNumber.replace(/\D/g, '');
    vcard += `\nURL;TYPE=WhatsApp:https://wa.me/${clean}`;
  }

  if (bio) vcard += `\nNOTE:${bio}`;

  if (tapCard.customLinks && tapCard.customLinks.length > 0) {
    tapCard.customLinks.forEach(link => {
      vcard += `\nURL;TYPE=${link.label}:${link.url}`;
    });
  }

  vcard += `\nEND:VCARD`;

  return vcard;
}

export function getWrappedTapCardURL(vcard: string) {
    const encoded = btoa(unescape(encodeURIComponent(vcard)));
    return `https://qr-qrix.netlify.app/?data=${encoded}`;
}
