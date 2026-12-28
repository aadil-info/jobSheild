import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Button from '../components/ui/Button.jsx';
import UserAvatar from '../components/ui/UserAvatar.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { getApiErrorMessage, getApiFieldErrors } from '../services/apiClient.js';
import {
  deleteAvatarRequest,
  getProfileRequest,
  updateProfileRequest,
  uploadAvatarRequest,
} from '../services/userService.js';

const EXPERIENCE_OPTIONS = [
  '',
  'Entry-level',
  'Junior',
  'Mid-level',
  'Senior',
  'Lead',
  'Executive',
];

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function mapUserToForm(user) {
  return {
    name: user?.name || '',
    phone: user?.phone || '',
    location: user?.location || '',
    headline: user?.headline || '',
    about: user?.about || '',
    career: {
      currentRole: user?.career?.currentRole || '',
      targetRole: user?.career?.targetRole || '',
      experienceLevel: user?.career?.experienceLevel || '',
      skills: Array.isArray(user?.career?.skills) ? user.career.skills : [],
      preferredLocation: user?.career?.preferredLocation || '',
      expectedSalary: user?.career?.expectedSalary || '',
      linkedinUrl: user?.career?.linkedinUrl || '',
      githubUrl: user?.career?.githubUrl || '',
      portfolioUrl: user?.career?.portfolioUrl || '',
    },
  };
}

const inputBaseClass =
  'w-full rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#000000] placeholder:text-neutral-400 transition-colors focus:border-[#000000] focus:outline-none';

function LabelledInput({ id, label, optional, error, hint, ...props }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[#000000]">
        {label}{' '}
        {optional && <span className="font-normal text-neutral-400">(optional)</span>}
      </label>
      <input id={id} className={inputBaseClass} aria-invalid={Boolean(error)} {...props} />
      {hint && !error && <p className="text-xs text-neutral-500">{hint}</p>}
      {error && <p className="text-xs text-[#000000] underline underline-offset-2">{error}</p>}
    </div>
  );
}

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState(() => mapUserToForm(user));
  const [skillInput, setSkillInput] = useState('');
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [avatarError, setAvatarError] = useState('');
  const [avatarSuccess, setAvatarSuccess] = useState('');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isRemovingAvatar, setIsRemovingAvatar] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const result = await getProfileRequest();
        if (active && result?.data?.user) {
          updateUser(result.data.user);
          setForm(mapUserToForm(result.data.user));
        }
      } catch (error) {
        if (active) {
          setProfileError(getApiErrorMessage(error, 'Failed to load profile information.'));
        }
      } finally {
        if (active) {
          setIsLoadingProfile(false);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [updateUser]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handlePersonalChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    setProfileSuccess('');
  }

  function handleCareerChange(field, value) {
    setForm((prev) => ({
      ...prev,
      career: { ...prev.career, [field]: value },
    }));
    setFieldErrors((prev) => ({ ...prev, [`career.${field}`]: undefined }));
    setProfileSuccess('');
  }

  function handleAddSkill() {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (trimmed.length > 50) {
      setFieldErrors((prev) => ({
        ...prev,
        'career.skills': 'Each skill must be at most 50 characters.',
      }));
      return;
    }

    setForm((prev) => {
      if (prev.career.skills.length >= 30) {
        setFieldErrors((e) => ({
          ...e,
          'career.skills': 'You can add up to 30 technical skills.',
        }));
        return prev;
      }
      const exists = prev.career.skills.some((s) => s.toLowerCase() === trimmed.toLowerCase());
      if (exists) return prev;
      return {
        ...prev,
        career: {
          ...prev.career,
          skills: [...prev.career.skills, trimmed],
        },
      };
    });

    setSkillInput('');
    setFieldErrors((prev) => ({ ...prev, 'career.skills': undefined }));
    setProfileSuccess('');
  }

  function handleRemoveSkill(skillToRemove) {
    setForm((prev) => ({
      ...prev,
      career: {
        ...prev.career,
        skills: prev.career.skills.filter((s) => s !== skillToRemove),
      },
    }));
    setProfileSuccess('');
  }

  function handleSkillKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleAddSkill();
    }
  }

  function clearSelectedPreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl('');
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function handleFileSelected(event) {
    setAvatarError('');
    setAvatarSuccess('');
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setAvatarError('Please select a valid JPEG, PNG, or WebP image.');
      event.target.value = '';
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError('Image is too large. Maximum allowed file size is 2 MB.');
      event.target.value = '';
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleUploadAvatar() {
    if (!selectedFile) return;
    setAvatarError('');
    setAvatarSuccess('');
    setIsUploadingAvatar(true);

    try {
      const result = await uploadAvatarRequest(selectedFile);
      if (result?.data?.user) {
        updateUser(result.data.user);
      }
      clearSelectedPreview();
      setAvatarSuccess('Profile photo updated successfully.');
    } catch (error) {
      setAvatarError(getApiErrorMessage(error, 'Failed to upload profile photo.'));
    } finally {
      setIsUploadingAvatar(false);
    }
  }

  async function handleRemoveAvatar() {
    setAvatarError('');
    setAvatarSuccess('');
    setIsRemovingAvatar(true);

    try {
      const result = await deleteAvatarRequest();
      if (result?.data?.user) {
        updateUser(result.data.user);
      }
      clearSelectedPreview();
      setAvatarSuccess('Profile photo removed.');
    } catch (error) {
      setAvatarError(getApiErrorMessage(error, 'Failed to remove profile photo.'));
    } finally {
      setIsRemovingAvatar(false);
    }
  }

  async function handleSubmitProfile(event) {
    event.preventDefault();
    setProfileError('');
    setProfileSuccess('');
    setFieldErrors({});
    setIsSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        location: form.location.trim(),
        headline: form.headline.trim(),
        about: form.about.trim(),
        career: {
          currentRole: form.career.currentRole.trim(),
          targetRole: form.career.targetRole.trim(),
          experienceLevel: form.career.experienceLevel,
          skills: form.career.skills,
          preferredLocation: form.career.preferredLocation.trim(),
          expectedSalary: form.career.expectedSalary.trim(),
          linkedinUrl: form.career.linkedinUrl.trim(),
          githubUrl: form.career.githubUrl.trim(),
          portfolioUrl: form.career.portfolioUrl.trim(),
        },
      };

      const result = await updateProfileRequest(payload);
      if (result?.data?.user) {
        updateUser(result.data.user);
        setForm(mapUserToForm(result.data.user));
      }
      setProfileSuccess('Profile updated successfully.');
    } catch (error) {
      const details = getApiFieldErrors(error);
      if (details) {
        setFieldErrors(details);
      }
      setProfileError(getApiErrorMessage(error, 'Could not update your profile.'));
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoadingProfile) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="flex items-center gap-2.5 text-sm text-neutral-600">
          <Loader2 className="h-4 w-4 animate-spin text-[#000000]" />
          <span>Loading profile...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Profile Photo Section */}
      <section className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <UserAvatar
              name={form.name || user?.name}
              avatarUrl={user?.avatarUrl}
              srcOverride={previewUrl || undefined}
              size="xl"
            />
            <div className="min-w-0">
              <h2 className="text-lg font-semibold tracking-tight text-[#000000]">
                Profile Photo
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                Upload a JPEG, PNG, or WebP image (max 2 MB). Photos are stored outside public
                web directories and served only to your authenticated session.
              </p>
              {selectedFile && (
                <p className="mt-1.5 truncate font-mono text-[11px] text-[#000000]">
                  Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileSelected}
              className="hidden"
              id="avatar-file-input"
              aria-label="Choose profile photo"
            />

            {selectedFile ? (
              <>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleUploadAvatar}
                  disabled={isUploadingAvatar}
                >
                  {isUploadingAvatar ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Upload className="h-3.5 w-3.5" />
                      Save Photo
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={clearSelectedPreview}
                  disabled={isUploadingAvatar}
                >
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isRemovingAvatar}
                >
                  <Camera className="h-3.5 w-3.5" />
                  {user?.avatarUrl ? 'Change Photo' : 'Upload Photo'}
                </Button>
                {user?.avatarUrl && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleRemoveAvatar}
                    disabled={isRemovingAvatar}
                  >
                    {isRemovingAvatar ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Removing...
                      </>
                    ) : (
                      <>
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </>
                    )}
                  </Button>
                )}
              </>
            )}
          </div>
        </div>

        {avatarError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-md border border-[#000000] bg-[#F5F5F5] px-3.5 py-2.5 text-xs text-[#000000]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{avatarError}</span>
          </div>
        )}

        {avatarSuccess && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2 rounded-md border border-[#E5E5E5] bg-[#F5F5F5] px-3.5 py-2.5 text-xs text-[#000000]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{avatarSuccess}</span>
          </div>
        )}
      </section>

      <form onSubmit={handleSubmitProfile} noValidate className="space-y-6">
        {profileError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-md border border-[#000000] bg-[#F5F5F5] px-4 py-3 text-sm text-[#000000]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{profileError}</span>
          </div>
        )}

        {profileSuccess && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-md border border-[#E5E5E5] bg-[#F5F5F5] px-4 py-3 text-sm text-[#000000]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{profileSuccess}</span>
          </div>
        )}

        {/* Personal Information Section */}
        <section className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
          <div className="border-b border-[#E5E5E5] pb-4">
            <h2 className="text-lg font-semibold tracking-tight text-[#000000]">
              Personal Information
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Basic details shown in your JobShield AI workspace.
            </p>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <LabelledInput
              id="profile-name"
              label="Full name"
              type="text"
              value={form.name}
              onChange={(e) => handlePersonalChange('name', e.target.value)}
              placeholder="Your full name"
              required
              error={fieldErrors.name}
            />

            <LabelledInput
              id="profile-email"
              label="Email address"
              type="email"
              value={user?.email || ''}
              readOnly
              disabled
              className={`${inputBaseClass} cursor-not-allowed bg-[#F5F5F5] text-neutral-500`}
              hint="Account email cannot be changed directly."
            />

            <LabelledInput
              id="profile-phone"
              label="Phone number"
              optional
              type="tel"
              value={form.phone}
              onChange={(e) => handlePersonalChange('phone', e.target.value)}
              placeholder="+1 (555) 000-0000"
              error={fieldErrors.phone}
            />

            <LabelledInput
              id="profile-location"
              label="Location"
              type="text"
              value={form.location}
              onChange={(e) => handlePersonalChange('location', e.target.value)}
              placeholder="City, Country"
              error={fieldErrors.location}
            />

            <div className="sm:col-span-2">
              <LabelledInput
                id="profile-headline"
                label="Professional headline"
                type="text"
                value={form.headline}
                onChange={(e) => handlePersonalChange('headline', e.target.value)}
                placeholder="e.g. Full Stack Engineer focused on TypeScript & Node.js"
                error={fieldErrors.headline}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <div className="flex items-center justify-between">
                <label htmlFor="profile-about" className="block text-sm font-medium text-[#000000]">
                  About me
                </label>
                <span className="font-mono text-[11px] text-neutral-400">
                  {form.about.length}/1500
                </span>
              </div>
              <textarea
                id="profile-about"
                rows={4}
                maxLength={1500}
                value={form.about}
                onChange={(e) => handlePersonalChange('about', e.target.value)}
                placeholder="Share a brief summary of your background, goals, and strengths."
                className={inputBaseClass}
              />
              {fieldErrors.about && (
                <p className="text-xs text-[#000000] underline underline-offset-2">
                  {fieldErrors.about}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Career Information Section */}
        <section className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
          <div className="border-b border-[#E5E5E5] pb-4">
            <h2 className="text-lg font-semibold tracking-tight text-[#000000]">
              Career Information
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Help keep your target roles, skills, and portfolio links organized in one place.
            </p>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <LabelledInput
              id="career-current-role"
              label="Current job role"
              type="text"
              value={form.career.currentRole}
              onChange={(e) => handleCareerChange('currentRole', e.target.value)}
              placeholder="e.g. Software Developer"
              error={fieldErrors['career.currentRole']}
            />

            <LabelledInput
              id="career-target-role"
              label="Target job role"
              type="text"
              value={form.career.targetRole}
              onChange={(e) => handleCareerChange('targetRole', e.target.value)}
              placeholder="e.g. Senior Backend Engineer"
              error={fieldErrors['career.targetRole']}
            />

            <div className="space-y-1.5">
              <label
                htmlFor="career-experience-level"
                className="block text-sm font-medium text-[#000000]"
              >
                Experience level
              </label>
              <select
                id="career-experience-level"
                value={form.career.experienceLevel}
                onChange={(e) => handleCareerChange('experienceLevel', e.target.value)}
                className={inputBaseClass}
              >
                <option value="">Select experience level</option>
                {EXPERIENCE_OPTIONS.filter(Boolean).map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
              {fieldErrors['career.experienceLevel'] && (
                <p className="text-xs text-[#000000] underline underline-offset-2">
                  {fieldErrors['career.experienceLevel']}
                </p>
              )}
            </div>

            <LabelledInput
              id="career-preferred-location"
              label="Preferred job location"
              type="text"
              value={form.career.preferredLocation}
              onChange={(e) => handleCareerChange('preferredLocation', e.target.value)}
              placeholder="e.g. Remote, Bengaluru, London"
              error={fieldErrors['career.preferredLocation']}
            />

            <LabelledInput
              id="career-expected-salary"
              label="Expected salary"
              optional
              type="text"
              value={form.career.expectedSalary}
              onChange={(e) => handleCareerChange('expectedSalary', e.target.value)}
              placeholder="e.g. $90,000 - $110,000 / year"
              error={fieldErrors['career.expectedSalary']}
            />

            <LabelledInput
              id="career-linkedin"
              label="LinkedIn URL"
              type="url"
              value={form.career.linkedinUrl}
              onChange={(e) => handleCareerChange('linkedinUrl', e.target.value)}
              placeholder="https://linkedin.com/in/your-handle"
              error={fieldErrors['career.linkedinUrl']}
            />

            <LabelledInput
              id="career-github"
              label="GitHub URL"
              type="url"
              value={form.career.githubUrl}
              onChange={(e) => handleCareerChange('githubUrl', e.target.value)}
              placeholder="https://github.com/your-handle"
              error={fieldErrors['career.githubUrl']}
            />

            <LabelledInput
              id="career-portfolio"
              label="Portfolio URL"
              type="url"
              value={form.career.portfolioUrl}
              onChange={(e) => handleCareerChange('portfolioUrl', e.target.value)}
              placeholder="https://yourportfolio.com"
              error={fieldErrors['career.portfolioUrl']}
            />

            {/* Technical skills editor */}
            <div className="space-y-2 sm:col-span-2">
              <div className="flex items-center justify-between">
                <label htmlFor="career-skill-input" className="block text-sm font-medium text-[#000000]">
                  Technical skills
                </label>
                <span className="font-mono text-[11px] text-neutral-400">
                  {form.career.skills.length}/30
                </span>
              </div>

              <div className="flex gap-2">
                <input
                  id="career-skill-input"
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={handleSkillKeyDown}
                  placeholder="Add a skill (e.g. React, MongoDB) and press Enter"
                  className={inputBaseClass}
                />
                <Button type="button" variant="secondary" onClick={handleAddSkill}>
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>

              {fieldErrors['career.skills'] && (
                <p className="text-xs text-[#000000] underline underline-offset-2">
                  {fieldErrors['career.skills']}
                </p>
              )}

              {form.career.skills.length > 0 ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  {form.career.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-[#F5F5F5] px-3 py-1 text-xs font-medium text-[#000000]"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        className="cursor-pointer text-neutral-500 transition-colors hover:text-[#000000]"
                        aria-label={`Remove ${skill}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-neutral-400">No skills added yet.</p>
              )}
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" size="lg" disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving changes...
              </>
            ) : (
              'Save Profile'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
