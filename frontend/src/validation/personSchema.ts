import * as yup from 'yup';

export const personSchema = yup.object({
  firstName: yup.string().required('First name is required').max(100),
  middleName: yup.string().nullable().max(100).default(null),
  lastName: yup.string().required('Last name is required').max(100),
  email: yup.string().required('Email is required').email('Must be a valid email'),
  country: yup.string().nullable().max(2, 'Use 2-letter country code').default(null),
  dateOfBirth: yup.string().nullable().default(null),
  phone: yup.string().nullable().max(30).default(null),
  bio: yup.string().nullable().max(1000).default(null),
});

export type PersonFormValues = yup.InferType<typeof personSchema>;
