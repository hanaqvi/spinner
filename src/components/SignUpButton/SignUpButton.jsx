import { useNavigate } from 'react-router-dom';


export default function SignUpButton() {

    const navigate = useNavigate();

    const handleClick = () => {
        navigate(`/sign-up`);
    }


    return (
        <button onClick={handleClick} aria-label="Sign Up">
            Sign Up
        </button>
    )
}