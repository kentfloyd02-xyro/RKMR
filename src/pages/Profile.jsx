import { useEffect, useRef, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import CoolAlert from 'coolalertjs/dist/coolalert.js';

const DEFAULT_AVATAR = '/assets/img/tech-ronald.jpg';
const AVATAR_SIZE = 256;

async function prepareAvatar(file) {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file.');
  }

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Unable to read the selected image.'));
    reader.readAsDataURL(file);
  });

  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');

      if (!context) {
        reject(new Error('Unable to process the selected image.'));
        return;
      }

      const squareSize = Math.min(image.width, image.height);
      const sourceX = (image.width - squareSize) / 2;
      const sourceY = (image.height - squareSize) / 2;

      canvas.width = AVATAR_SIZE;
      canvas.height = AVATAR_SIZE;
      context.drawImage(
        image,
        sourceX,
        sourceY,
        squareSize,
        squareSize,
        0,
        0,
        AVATAR_SIZE,
        AVATAR_SIZE,
      );

      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };

    image.onerror = () => reject(new Error('Unable to process the selected image.'));
    image.src = dataUrl;
  });
}

function buildProfileForm(user) {
  const username = user?.username || 'Admin.example';
  const displayName = username.replace(/[._-]+/g, ' ').trim();
  const nameParts = displayName.split(/\s+/).filter(Boolean);
  const derivedFirstName = nameParts[0] ? nameParts[0][0].toUpperCase() + nameParts[0].slice(1) : 'Admin';
  const derivedLastName = nameParts[1] ? nameParts[1][0].toUpperCase() + nameParts[1].slice(1) : 'Example';

  return {
    username,
    email: user?.email || `${username.replace(/\s+/g, '.')}@example.com`,
    firstName: user?.firstName || derivedFirstName,
    lastName: user?.lastName || derivedLastName,
    address: user?.address || 'BCP TAMBAYAN',
    city: user?.city || 'Manila',
    country: user?.country || 'Philippines',
    postalCode: user?.postalCode || '1412',
    about: user?.about || 'DEVS: ROMEL CABS,KENT,RONALD,ROLAND',
    avatar: user?.avatar || DEFAULT_AVATAR,
  };
}

function ProfileField({ label, name, value, onChange, type = 'text', placeholder }) {
  return (
    <div className="w-full max-w-full px-3 mb-4">
      <label className="mb-2 ml-1 block text-xs font-bold uppercase text-slate-700 dark:text-white">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        className="text-sm focus:shadow-primary-outline ease block w-full rounded-lg border border-solid border-gray-300 bg-white bg-clip-padding px-3 py-2 text-gray-700 transition-all placeholder:text-gray-500 focus:border-blue-500 focus:outline-none focus:transition-shadow dark:bg-slate-850 dark:text-white"
        placeholder={placeholder || label}
      />
    </div>
  );
}

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState(() => buildProfileForm(user));
  const [notice, setNotice] = useState('');
  const avatarInputRef = useRef(null);

  useEffect(() => {
    setFormData(buildProfileForm(user));
  }, [user]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setNotice('');

    const result = await updateProfile(formData);

    if (result.success) {
      CoolAlert.show({
        toast: false,
        title: 'Profile Updated',
        showCancelButton: false,
        text: 'Your details have been updated successfully.',
        icon: 'success',
        position: 'top-right',
        duration: 2500,
      });
      return;
    }

    setNotice(result.message);
  };

  const handleAvatarButtonClick = () => {
    avatarInputRef.current?.click();
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setNotice('');

    try {
      const avatar = await prepareAvatar(file);
      const nextProfile = {
        ...formData,
        avatar,
      };

      setFormData(nextProfile);

      const result = await updateProfile(nextProfile);

      if (result.success) {
        CoolAlert.show({
          toast: false,
          title: 'Avatar Updated',
          showCancelButton: false,
          text: 'Your profile photo has been updated successfully.',
          icon: 'success',
          position: 'top-right',
          duration: 2500,
        });
        return;
      }

      setNotice(result.message);
    } catch (error) {
      setNotice(error.message || 'Unable to update the avatar right now.');
    } finally {
      event.target.value = '';
    }
  };

  const displayName = `${formData.firstName} ${formData.lastName}`.trim();

  return (
    <DashboardLayout activeItem="Profile">
      <style>
        {`
          @media (min-width: 1280px) {
            .profile-main-column {
              flex: 0 0 66.666667%;
              max-width: 66.666667%;
            }

            .profile-side-column {
              flex: 0 0 33.333333%;
              max-width: 33.333333%;
            }
          }

          @media (min-width: 1024px) {
            .profile-form-half {
              flex: 0 0 50%;
              max-width: 50%;
            }

            .profile-form-third {
              flex: 0 0 33.333333%;
              max-width: 33.333333%;
            }
          }
        `}
      </style>

      <div className="w-full px-6 pt-4 pb-6 mx-auto">
        <section
          className="relative overflow-hidden rounded-2xl shadow-xl"
          style={{
            minHeight: '185px',
            backgroundImage:
              "linear-gradient(rgba(34, 45, 94, 0.78), rgba(59, 47, 122, 0.78)), url('/assets/img/bg-image-clothing.jpg')",
            backgroundPosition: 'center',
            backgroundSize: 'cover',
          }}
        />

        <div className="relative z-10 flex flex-wrap -mx-3 items-start" style={{ marginTop: '-64px' }}>
          <div className="profile-main-column w-full max-w-full px-3 mb-6 xl:mb-0">
            <div className="relative flex min-w-0 flex-col break-words rounded-2xl bg-white bg-clip-border shadow-xl dark:bg-slate-850 dark:shadow-dark-xl">
              <div className="flex items-center justify-between rounded-t-2xl p-6 pb-4">
                <h5 className="mb-0 dark:text-white">My account</h5>
                <button
                  type="submit"
                  form="profile-form"
                  className="inline-block rounded-lg bg-gradient-to-tl from-blue-500 to-violet-500 px-5 py-2 text-center align-middle text-xs font-bold uppercase leading-normal tracking-tight-rem text-white shadow-md transition-all ease-in hover:-translate-y-px active:opacity-85"
                >
                  UPDATE
                </button>
              </div>

              <div className="flex-auto p-6 pt-2">
                <form id="profile-form" onSubmit={handleSubmit}>
                  <div className="mb-6">
                    <h6 className="mb-4 text-xs font-bold uppercase text-slate-400 dark:text-white dark:opacity-60">
                      User information
                    </h6>
                    <div className="flex flex-wrap -mx-3">
                      <div className="profile-form-half w-full max-w-full">
                        <ProfileField
                          label="Username"
                          name="username"
                          value={formData.username}
                          onChange={handleChange}
                          placeholder="Username"
                        />
                      </div>

                      <div className="profile-form-half w-full max-w-full">
                        <ProfileField
                          label="Email address"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="Email address"
                        />
                      </div>

                      <div className="profile-form-half w-full max-w-full">
                        <ProfileField
                          label="First name"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleChange}
                          placeholder="First name"
                        />
                      </div>

                      <div className="profile-form-half w-full max-w-full">
                        <ProfileField
                          label="Last name"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleChange}
                          placeholder="Last name"
                        />
                      </div>
                    </div>
                  </div>

                  <hr className="h-px my-6 bg-transparent bg-gradient-to-r from-transparent via-black/20 to-transparent dark:bg-gradient-to-r dark:from-transparent dark:via-white/40 dark:to-transparent" />

                  <div className="mb-6">
                    <h6 className="mb-4 text-xs font-bold uppercase text-slate-400 dark:text-white dark:opacity-60">
                      Contact information
                    </h6>
                    <div className="flex flex-wrap -mx-3">
                      <div className="w-full max-w-full">
                        <ProfileField
                          label="Address"
                          name="address"
                          value={formData.address}
                          onChange={handleChange}
                          placeholder="Home Address"
                        />
                      </div>

                      <div className="profile-form-third w-full max-w-full">
                        <ProfileField
                          label="City"
                          name="city"
                          value={formData.city}
                          onChange={handleChange}
                          placeholder="City"
                        />
                      </div>

                      <div className="profile-form-third w-full max-w-full">
                        <ProfileField
                          label="Country"
                          name="country"
                          value={formData.country}
                          onChange={handleChange}
                          placeholder="Country"
                        />
                      </div>

                      <div className="profile-form-third w-full max-w-full">
                        <ProfileField
                          label="Postal code"
                          name="postalCode"
                          value={formData.postalCode}
                          onChange={handleChange}
                          placeholder="Postal code"
                        />
                      </div>
                    </div>
                  </div>

                  <hr className="h-px my-6 bg-transparent bg-gradient-to-r from-transparent via-black/20 to-transparent dark:bg-gradient-to-r dark:from-transparent dark:via-white/40 dark:to-transparent" />

                  <div>
                    <label className="mb-2 ml-1 block text-xs font-bold uppercase text-slate-700 dark:text-white">
                      About me
                    </label>
                    <textarea
                      rows={4}
                      name="about"
                      value={formData.about}
                      onChange={handleChange}
                      className="text-sm focus:shadow-primary-outline ease block w-full rounded-lg border border-solid border-gray-300 bg-white bg-clip-padding px-3 py-2 text-gray-700 transition-all placeholder:text-gray-500 focus:border-blue-500 focus:outline-none focus:transition-shadow dark:bg-slate-850 dark:text-white"
                      placeholder="A few words about you..."
                    />
                  </div>

                  {notice ? (
                    <div className="mt-6 rounded-lg bg-blue-500/13 px-4 py-3 text-sm font-semibold text-blue-500">
                      {notice}
                    </div>
                  ) : null}
                </form>
              </div>
            </div>
          </div>

          <div className="profile-side-column w-full max-w-full px-3">
            <div className="relative flex min-w-0 flex-col break-words rounded-2xl bg-white bg-clip-border shadow-xl dark:bg-slate-850 dark:shadow-dark-xl">
              <div className="flex items-center justify-between p-6 pb-0">
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
                <button
                  type="button"
                  onClick={handleAvatarButtonClick}
                  className="inline-block rounded-lg bg-cyan-500 px-4 py-2 text-center align-middle text-xs font-bold uppercase leading-normal tracking-tight-rem text-white shadow-md transition-all ease-in hover:-translate-y-px active:opacity-85"
                >
                  UPDATE AVATAR
                </button>

                <button
                  type="button"
                  className="inline-block rounded-lg bg-slate-700 px-4 py-2 text-center align-middle text-xs font-bold uppercase leading-normal tracking-tight-rem text-white shadow-md transition-all ease-in hover:-translate-y-px active:opacity-85"
                >
                  DETAILS
                </button>
              </div>

              <div className="px-6 pb-6 text-center">
                <img
                  src={formData.avatar}
                  alt={displayName}
                  className="mx-auto block rounded-circle border-4 border-solid border-white shadow-xl"
                  style={{
                    marginTop: '-54px',
                    width: '110px',
                    height: '110px',
                    objectFit: 'cover',
                  }}
                />

                <div className="mt-6 flex items-center justify-center">
                  <div className="text-center" style={{ minWidth: '72px' }}>
                    <h6 className="mb-0 dark:text-white">0 </h6>
                    <span className="mt-1 block text-sm text-slate-500 dark:text-white dark:opacity-70">
                      Orders
                    </span>
                  </div>
                  <div className="text-center" style={{ minWidth: '72px', marginLeft: '18px' }}>
                    <h6 className="mb-0 dark:text-white">0</h6>
                    <span className="mt-1 block text-sm text-slate-500 dark:text-white dark:opacity-70">
                      Cart
                    </span>
                  </div>
                </div>

                <div className="mt-6">
                  <h5 className="mb-1 dark:text-white">{displayName}</h5>
                  <p className="mb-1 text-sm text-slate-500 dark:text-white dark:opacity-70">
                    {formData.city}, {formData.country}
                  </p>
                  <p className="mb-1 text-sm dark:text-white">@{formData.username}</p>
                  <p className="mb-0 text-sm text-slate-500 dark:text-white dark:opacity-70">
                    {formData.email}
                  </p>
                </div>

                <hr className="h-px my-6 bg-transparent bg-gradient-to-r from-transparent via-black/20 to-transparent dark:bg-gradient-to-r dark:from-transparent dark:via-white/40 dark:to-transparent" />

                <p className="mb-4 text-sm leading-relaxed text-slate-500 dark:text-white dark:opacity-70">
                  {formData.about}
                </p>

                <button
                  type="button"
                  className="inline-block border-0 bg-transparent p-0 text-sm font-semibold text-blue-500 transition-all hover:opacity-80"
                >
                  Show more
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
