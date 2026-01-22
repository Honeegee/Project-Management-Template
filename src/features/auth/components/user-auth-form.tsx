'use client';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import * as z from 'zod';
import { FormInput } from '@/components/forms/form-input';
import { signIn } from 'next-auth/react';
import { signUp } from '@/app/auth/actions';
import Link from 'next/link';

const formSchema = z.object({
  email: z.string().email({ message: 'Enter a valid email address' }),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters' })
});

type UserFormValue = z.infer<typeof formSchema>;

interface UserAuthFormProps {
  mode: 'signin' | 'signup';
}

export default function UserAuthForm({ mode }: UserAuthFormProps) {
  const router = useRouter();
  const [loading, startTransition] = useTransition();
  const defaultValues = {
    email: '',
    password: ''
  };
  const form = useForm<UserFormValue>({
    resolver: zodResolver(formSchema),
    defaultValues
  });

  const onSubmit = async (data: UserFormValue) => {
    startTransition(async () => {
      try {
        if (mode === 'signin') {
          const result = await signIn('credentials', {
            email: data.email,
            password: data.password,
            redirect: false
          });

          if (result?.error) {
            toast.error('Invalid email or password');
            return;
          }

          toast.success('Signed in successfully!');
          router.push('/dashboard/kanban');
          router.refresh();
        } else {
          const formData = new FormData();
          formData.append('email', data.email);
          formData.append('password', data.password);

          const result = await signUp(formData);

          if (result.error) {
            toast.error(result.error);
            return;
          }

          toast.success('Account created! You can now sign in.');
          router.push('/auth/sign-in');
        }
      } catch (error: any) {
        toast.error(error.message || 'An error occurred');
      }
    });
  };

  return (
    <Form
      form={form}
      onSubmit={form.handleSubmit(onSubmit)}
      className='w-full space-y-4'
    >
      <FormInput
        control={form.control}
        name='email'
        label='Email'
        placeholder='Enter your email...'
        type='email'
        disabled={loading}
      />
      <FormInput
        control={form.control}
        name='password'
        label='Password'
        placeholder='Enter your password...'
        type='password'
        disabled={loading}
      />

      <Button disabled={loading} className='mt-2 ml-auto w-full' type='submit'>
        {mode === 'signin' ? 'Sign In' : 'Sign Up'}
      </Button>
    </Form>
  );
}
