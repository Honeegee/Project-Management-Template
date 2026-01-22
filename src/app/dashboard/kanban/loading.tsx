import PageContainer from '@/components/layout/page-container';
import { Skeleton } from '@/components/ui/skeleton';

export default function KanbanLoading() {
  return (
    <PageContainer
      pageTitle='Kanban Board'
      pageDescription='Manage your tasks'
      pageHeaderAction={
        <div className='flex items-center gap-2'>
          <Skeleton className='h-10 w-32' />
        </div>
      }
    >
      <div className='flex flex-col space-y-6'>
        {/* Board header skeleton */}
        <div className='flex items-center justify-between'>
          <Skeleton className='h-8 w-48' />
          <div className='flex items-center gap-2'>
            <Skeleton className='h-10 w-24' />
            <Skeleton className='h-10 w-10' />
          </div>
        </div>

        {/* Kanban columns skeleton */}
        <div className='grid grid-cols-1 gap-6 md:grid-cols-3'>
          {/* To Do column */}
          <div className='space-y-4'>
            <div className='flex items-center justify-between'>
              <Skeleton className='h-6 w-24' />
              <Skeleton className='h-8 w-8 rounded-full' />
            </div>
            <div className='space-y-3'>
              {[1, 2, 3].map((i) => (
                <div key={i} className='space-y-3 rounded-lg border p-4'>
                  <Skeleton className='h-5 w-3/4' />
                  <Skeleton className='h-4 w-1/2' />
                  <div className='flex items-center justify-between'>
                    <Skeleton className='h-8 w-8 rounded-full' />
                    <Skeleton className='h-6 w-16' />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* In Progress column */}
          <div className='space-y-4'>
            <div className='flex items-center justify-between'>
              <Skeleton className='h-6 w-32' />
              <Skeleton className='h-8 w-8 rounded-full' />
            </div>
            <div className='space-y-3'>
              {[1, 2].map((i) => (
                <div key={i} className='space-y-3 rounded-lg border p-4'>
                  <Skeleton className='h-5 w-2/3' />
                  <Skeleton className='h-4 w-1/2' />
                  <div className='flex items-center justify-between'>
                    <Skeleton className='h-8 w-8 rounded-full' />
                    <Skeleton className='h-6 w-20' />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Done column */}
          <div className='space-y-4'>
            <div className='flex items-center justify-between'>
              <Skeleton className='h-6 w-20' />
              <Skeleton className='h-8 w-8 rounded-full' />
            </div>
            <div className='space-y-3'>
              {[1].map((i) => (
                <div key={i} className='space-y-3 rounded-lg border p-4'>
                  <Skeleton className='h-5 w-1/2' />
                  <Skeleton className='h-4 w-1/3' />
                  <div className='flex items-center justify-between'>
                    <Skeleton className='h-8 w-8 rounded-full' />
                    <Skeleton className='h-6 w-12' />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
