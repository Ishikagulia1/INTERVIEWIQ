import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { Camera, Award, Lock } from 'lucide-react';
import usersApi from '@/api/users';
import badgesApi from '@/api/badges';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(50),
  bio: z.string().max(300, 'Bio must be under 300 characters').optional(),
  linkedin: z.string().url('Must be a valid URL').or(z.literal('')).optional(),
  github: z.string().url('Must be a valid URL').or(z.literal('')).optional(),
  portfolio: z.string().url('Must be a valid URL').or(z.literal('')).optional(),
  college: z.string().max(150).optional(),
  targetRole: z.string().max(100).optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const rarityColor: Record<string, string> = {
  Common: 'bg-slate-500/10 text-slate-600',
  Rare: 'bg-blue-500/10 text-blue-600',
  Epic: 'bg-purple-500/10 text-purple-600',
  Legendary: 'bg-amber-500/10 text-amber-600',
};

export default function Profile() {
  const { user, setUser } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = useState(false);

  const { data: achievements, isLoading: achievementsLoading } = useQuery({
    queryKey: ['my-achievements'],
    queryFn: badgesApi.getMyAchievements,
    select: (res) => res.data.data.achievements,
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      bio: user?.profile.bio || '',
      linkedin: user?.profile.linkedin || '',
      github: user?.profile.github || '',
      portfolio: user?.profile.portfolio || '',
      college: user?.profile.college || '',
      targetRole: user?.profile.targetRole || '',
    },
  });

  const avatarMutation = useMutation({
    mutationFn: (formData: FormData) => usersApi.updateAvatar(formData),
    onSuccess: (res) => {
      setUser((prev) => (prev ? { ...prev, avatar: res.data.data.avatar } : prev));
      toast({ title: 'Avatar updated' });
    },
    onError: () => toast({ variant: 'destructive', title: 'Failed to update avatar' }),
  });

  const profileMutation = useMutation({
    mutationFn: (values: ProfileFormValues) =>
      usersApi.updateProfile({
        name: values.name,
        profile: {
          bio: values.bio,
          linkedin: values.linkedin,
          github: values.github,
          portfolio: values.portfolio,
          college: values.college,
          targetRole: values.targetRole,
        },
      }),
    onSuccess: (res) => {
      setUser(res.data.data.user);
      setIsEditing(false);
      toast({ title: 'Profile updated' });
    },
    onError: (error) => {
      const message = isAxiosError(error) ? error.response?.data?.message : 'Failed to update profile.';
      toast({ variant: 'destructive', title: 'Update failed', description: message });
    },
  });

  const onSubmit = (values: ProfileFormValues) => profileMutation.mutate(values);

  const handleAvatarSelect = (file: File | undefined) => {
    if (!file) return;
    const formData = new FormData();
    formData.append('avatar', file);
    avatarMutation.mutate(formData);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card>
        <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
          <div className="relative">
            <Avatar className="h-24 w-24">
              <AvatarImage src={user?.avatar?.url} alt={user?.name} />
              <AvatarFallback className="text-2xl">{user?.name?.[0]?.toUpperCase()}</AvatarFallback>
            </Avatar>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow"
            >
              <Camera className="h-4 w-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleAvatarSelect(e.target.files?.[0])}
            />
          </div>
          <div>
            <h1 className="text-xl font-bold">{user?.name}</h1>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
          <div className="flex gap-4 text-sm">
            <div>
              <p className="font-semibold">{user?.gamification.level}</p>
              <p className="text-xs text-muted-foreground">Level</p>
            </div>
            <div>
              <p className="font-semibold">{user?.gamification.xp}</p>
              <p className="text-xs text-muted-foreground">XP</p>
            </div>
            <div>
              <p className="font-semibold">{user?.gamification.totalInterviews}</p>
              <p className="text-xs text-muted-foreground">Interviews</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="details">
        <TabsList>
          <TabsTrigger value="details">Profile Details</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>

        <TabsContent value="details">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Personal Information</CardTitle>
              {!isEditing && (
                <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                  Edit
                </Button>
              )}
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full name</Label>
                    <Input id="name" disabled={!isEditing} error={!!errors.name} {...register('name')} />
                    {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="targetRole">Target role</Label>
                    <Input id="targetRole" disabled={!isEditing} placeholder="e.g. SDE-1" {...register('targetRole')} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea id="bio" disabled={!isEditing} rows={3} {...register('bio')} />
                  {errors.bio && <p className="text-xs text-destructive">{errors.bio.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="college">College / University</Label>
                  <Input id="college" disabled={!isEditing} {...register('college')} />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="linkedin">LinkedIn</Label>
                    <Input id="linkedin" disabled={!isEditing} placeholder="https://linkedin.com/in/..." {...register('linkedin')} />
                    {errors.linkedin && <p className="text-xs text-destructive">{errors.linkedin.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="github">GitHub</Label>
                    <Input id="github" disabled={!isEditing} placeholder="https://github.com/..." {...register('github')} />
                    {errors.github && <p className="text-xs text-destructive">{errors.github.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="portfolio">Portfolio</Label>
                    <Input id="portfolio" disabled={!isEditing} placeholder="https://..." {...register('portfolio')} />
                    {errors.portfolio && <p className="text-xs text-destructive">{errors.portfolio.message}</p>}
                  </div>
                </div>

                {isEditing && (
                  <div className="flex gap-3 pt-2">
                    <Button type="button" variant="outline" className="flex-1" onClick={() => setIsEditing(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" className="flex-1" isLoading={isSubmitting}>
                      Save Changes
                    </Button>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="achievements">
          {achievementsLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : (achievements || []).length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-16 text-center text-muted-foreground">
              <Award className="h-10 w-10" />
              <p>No badges unlocked yet. Complete interviews to start earning them!</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {achievements?.map((achievement) => (
                <Card key={achievement._id}>
                  <CardContent className="flex items-center gap-4 p-4">
                    <div
                      className={cn(
                        'flex h-12 w-12 shrink-0 items-center justify-center rounded-full',
                        rarityColor[achievement.badge.rarity]
                      )}
                    >
                      <Award className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{achievement.badge.name}</p>
                      <p className="line-clamp-1 text-xs text-muted-foreground">{achievement.badge.description}</p>
                      <Badge variant="outline" className="mt-1 text-[10px]">
                        {achievement.badge.rarity}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <p className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
        <Lock className="h-3 w-3" /> Your profile is private and only visible to you and admins.
      </p>
    </div>
  );
}
