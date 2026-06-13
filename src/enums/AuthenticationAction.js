const AuthenticationAction={
	LogIn:'log-in',
	Guest:'guest',
	Register:'register',
	LogInViaEmail:'log-in-via-email',
	ForgotPassword:'forgot-password'
};
AuthenticationAction.getCssClass = function(value){
	return value+'-action';
}
AuthenticationAction.getDescription = function(value){
	switch(value){
		case AuthenticationAction.Guest:
			return "Guest";
		case AuthenticationAction.LogIn:
			return "Log In";
		case AuthenticationAction.Register:
			return "Register";
		case AuthenticationAction.LogInViaEmail:
			return "Log In Via Email";
		case AuthenticationAction.ForgotPassword:
			return "Reset Password";
	}
}
export default AuthenticationAction;
