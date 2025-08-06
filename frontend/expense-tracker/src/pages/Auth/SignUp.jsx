import React, { useState, useContext } from 'react';
import AuthLayout from '../../components/layouts/AuthLayout';
import { useNavigate, Link } from 'react-router-dom'; 
import Input from "../../components/Inputs/Input";
import { validateEmail } from '../../utils/helper';
import ProfilePhotoSelector from "../../components/Inputs/ProfilePhotoSelector";
import axiosInstance from '../../utils/axiosinstance';
import { API_PATHS } from '../../utils/apiPaths';
import { UserContext } from '../../context/userContext'; // Import UserContext
import uploadImage from '../../utils/uploadImage'; // Import the uploadImage utility


 const SignUp = () => {
  const[profilePic, setProfilePic] = useState(null);
  const [fullName,setFullName] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");

  const [error,setError] = useState(null);

  const { updateUser } = useContext(UserContext); // Import UserContext to access updateUser function

  const navigate = useNavigate();
  const handleSignUp = async(e) => {
    e.preventDefault();

    let profileImageUrl ="";
    if(!fullName){
      setError("Please enter your name");
      return;
    }
    if(!validateEmail(email)){
      setError("Please enter a valid email address.");
      return;
    }

    if(!password){
      setError("Please enter the password");
      return;
    }
    setError("");

    //Signup API call

    try{

      // upload profile image if selected
      if(profilePic) {  
        const imgUploadRes = await uploadImage(profilePic);
        profileImageUrl = imgUploadRes.imageUrl || "";
      }



      const response = await axiosInstance.post(API_PATHS.AUTH.REGISTER, {
        fullName,
        email,
        password,
        profileImageUrl ,
           
      });
      
      
    console.log("Register API response", response); 
      const {token, user} = response.data;
      if(token) {
        localStorage.setItem("token", token);
        updateUser(user); // Update user context with the signed-up user data
        navigate("/dashboard");
      }
  } catch(error) {
      if(error.response && error.response.data.message) {
        setError(error.response.data.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <AuthLayout>
      <div className='lg:w-[100%] h-auto md:h-full mt-10 md:mt-0 flex flex-col justify-center'>
        <h3 className='text-xl font-semibold text-black'>Create an Account</h3>
        <p className='text-xs text-slate-700 mt-[5px] mb-6'>
          Join us today by entering your details below.
        </p>
        <form onSubmit={handleSignUp}>

        <ProfilePhotoSelector image= {profilePic} setImage={setProfilePic}/>
        
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <Input 
            value={fullName}
            onChange={({target}) => setFullName(target.value)}
            label= "Full Name"
            placeholder = "John"
            type="text"
            />

            <Input
            value={email}
            onChange={({ target }) => setEmail(target.value)}
            label="Email Address"
            placeholder="john@example.com"
            type="text"
          />
          <div className='col-span-2'>
          <Input
            value={password}
            onChange={({ target }) => setPassword(target.value)}
            label="Password"
            placeholder="Minimum 8 Characters"
            type="password"
          />
          </div>   
          </div>
          {error && <p className='text-red-500 text-xs pb-2.5'>{error}</p>}

          <button
            type="submit"
            className="w-full text-sm font-medium text-white bg-violet-500 shadow-lg shadow-purple-600/5 p-[10px] rounded-md my-1 hover:bg-purple-600/15 hover:text-purple-600"
          >
          SIGN UP
          </button>
          <p className='text-[13px] text-slate-800 mt-3'>
            Already have an account?{" "}
            <Link className="font-medium text-primary underline" to="/login">
              Login
            </Link> 
          </p>
 
        </form>
      </div>
    </AuthLayout>
  )
}

export default SignUp;