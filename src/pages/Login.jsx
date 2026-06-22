
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CoolAlert from 'coolalertjs/dist/coolalert.js';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    username: 'admin',
    rememberMe: false,
  });
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (event) => {
    const { name, type, checked, value } = event.target;

    setFormData((currentValue) => ({
      ...currentValue,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    const { username } = formData;
    const result = await login({ username });

    if (result.success) {
      CoolAlert.show({
        toast: false,
        title: 'Login Successful',
        showCancelButton: false,
        text: 'You have been logged in successfully.',
        icon: 'success',
        position: 'top-right',
        duration: 2500,
      });

      const nextPath = location.state?.from?.pathname || '/dashboard';
      navigate(nextPath, { replace: true });
      return;
    }

    setErrorMessage(result.message);
  };

  return (
    <div className="bg-white text-base text-slate-500">
      

      <main className="mt-0 transition-all duration-200 ease-in-out">
        <section>
          <div className="relative flex items-center min-h-screen p-0 overflow-hidden bg-center bg-cover">
            <div className="container z-1">
              <div className="flex flex-wrap -mx-3">
                <div className="flex flex-col w-full max-w-full px-3 mx-auto shrink-0 md:flex-0 md:w-7/12 lg:w-5/12 xl:w-4/12 lg:mx-0">
                  <div className="relative flex flex-col min-w-0 break-words bg-transparent border-0 shadow-none rounded-2xl bg-clip-border lg:py-4">
                    <div className="p-6 pb-0 mb-0">
                      <h4 className="font-bold text-slate-700">Sign In</h4>
                      <p className="mb-0">Enter your username to continue</p>
                    </div>

                    <div className="flex-auto p-6">
                      <form role="form" onSubmit={handleSubmit}>
                        <div className="mb-4">
                          <input
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            placeholder="Username"
                            autoComplete="username"
                            className="focus:shadow-primary-outline block w-full appearance-none rounded-lg border border-solid border-gray-300 bg-white bg-clip-padding p-3 text-sm font-normal leading-5.6 text-gray-700 outline-none transition-all placeholder:text-gray-500 focus:border-fuchsia-300 focus:outline-none dark:bg-gray-950 dark:text-white/80 dark:placeholder:text-white/80"
                          />
                        </div>
                        <div className="flex items-center pl-12 mb-0.5 text-left min-h-6">
                          <input
                            id="rememberMe"
                            name="rememberMe"
                            checked={formData.rememberMe}
                            onChange={handleChange}
                            className="rounded-10 duration-250 ease-in-out after:rounded-circle after:shadow-2xl after:duration-250 checked:after:translate-x-5.3 relative float-left -ml-12 mt-0.5 h-5 w-10 cursor-pointer appearance-none border border-solid border-gray-200 bg-zinc-700/10 bg-none bg-contain bg-left bg-no-repeat align-top transition-all after:absolute after:top-px after:h-4 after:w-4 after:translate-x-px after:bg-white after:content-[''] checked:border-blue-500/95 checked:bg-blue-500/95 checked:bg-none checked:bg-right"
                            type="checkbox"
                          />
                          <label className="ml-2 cursor-pointer select-none text-sm font-normal text-slate-700" htmlFor="rememberMe">
                            Remember me
                          </label>
                        </div>
                        {errorMessage ? (
                          <p className="mt-4 text-sm font-semibold text-red-500">{errorMessage}</p>
                        ) : null}
                        <div className="text-center">
                          <button type="submit" className="inline-block w-full px-16 py-3.5 mt-6 mb-0 text-sm font-bold leading-normal text-center text-white align-middle transition-all bg-blue-500 border-0 rounded-lg cursor-pointer ease-in tracking-tight-rem shadow-md bg-150 bg-x-25 hover:-translate-y-px hover:shadow-xs active:opacity-85">
                            Enter dashboard
                          </button>
                        </div>
                      </form>
                    </div>
                    <p className='text-center text-sm'>Password authentication is disabled.</p>

                   
                  </div>
                </div>

                <div className="absolute top-0 right-0 hidden h-full w-6/12 max-w-full flex-col justify-center px-3 pr-0 my-auto text-center flex-0 lg:flex">
                  <div className="relative flex flex-col justify-center h-full px-24 m-4 overflow-hidden bg-cover rounded-xl bg-[url('https://raw.githubusercontent.com/creativetimofficial/public-assets/master/argon-dashboard-pro/assets/img/signin-ill.jpg')]">
                    <span className="absolute top-0 left-0 w-full h-full opacity-60 bg-center bg-cover bg-gradient-to-tl from-blue-500 to-violet-500" />
                    <h4 className="z-20 mt-12 font-bold text-white">&quot;Attention is the new currency&quot;</h4>
                    <p className="z-20 text-white">
                      The more effortless the writing looks, the more effort the writer actually put into the process.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      
    </div>
  );
}
