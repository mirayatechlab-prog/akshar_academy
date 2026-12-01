import {readFileSync} from 'node:fs';
const options = JSON.parse(readFileSync(new URL('../src/data/enquiryOptions.json',import.meta.url),'utf8'));
export const validEmail = value => typeof value === 'string' && value.length <= 254 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i.test(value);
export const enquiryStatuses = ['new','contacted','closed'];
export function validateEnquiry(input) {
  const errors = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Object.assign(new Error('Invalid enquiry.'),{status:400});
  const values = {};
  for (const key of ['name','phone','email','selectedClass','demoSlot','message']) values[key] = typeof input[key] === 'string' ? input[key].trim() : '';
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(input.submissionId || '')) errors.form = 'Refresh the page and try again.';
  if (values.name.length < 2 || values.name.length > 100 || /[\r\n\x00-\x1f]/.test(values.name)) errors.name = 'Enter a name between 2 and 100 characters.';
  if (!/^(?:\+91[\s-]?)?[6-9][0-9\s-]{9,14}$/.test(values.phone) || !/^(?:91)?[6-9]\d{9}$/.test(values.phone.replace(/\D/g,''))) errors.phone = 'Enter a valid 10-digit Indian mobile number, optionally with +91.';
  if (values.email && !validEmail(values.email)) errors.email = 'Enter a valid email address or leave blank.';
  if (!options.classes.includes(values.selectedClass)) errors.selectedClass = 'Select a valid class.';
  if (!options.demoSlots.includes(values.demoSlot)) errors.demoSlot = 'Select an available demo slot.';
  if (values.message.length < 5 || values.message.length > 500 || values.message.includes('\0')) errors.message = 'Enter your school, subjects, or question (5–500 characters).';
  if (input.website) errors.form = 'Unable to submit this enquiry.';
  if (Object.keys(errors).length) throw Object.assign(new Error('Please check the enquiry details.'),{status:400,fields:errors});
  return {...values,submissionId:input.submissionId};
}
