import eventEnable from '../core/eventEnable';
import WhenFinishedModifying from '../core/WhenFinishedModifying';
import exposeBinding from '../mvvm/exposeBinding';
import enableAcceptBindings from '../mvvm/enableAcceptBindings';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import isNullOrUndefined from '../core/isNullOrUndefined';
import Handles from '../core/Handles';
import AuthenticationAction from '../enums/AuthenticationAction';
import CurrentUserId from '../authentication/CurrentUserId';
import AuthenticationFailedReason from '../enums/AuthenticationFailedReason';
import PasswordInvalidReason from '../enums/PasswordInvalidReason';
import UsernameInvalidReason from '../enums/UsernameInvalidReason';
import EmailInvalidReason from '../enums/EmailInvalidReason';
import PhoneInvalidReason from '../enums/PhoneInvalidReason';
import AuthenticateFieldType from '../enums/AuthenticateFieldType';
import Constants from '../constants/Generated';
import IAT from '../authentication/IAT';
export default class AuthenticationViewModel{
	constructor({storage, api, defaultAuthenticationAction,
		credentialsSetup, signedIn}){
		eventEnable(this);
		this._storage = storage;
		this._api=api;
		this._credentialsSetup = credentialsSetup;
		this._signedIn = signedIn;
		if(isNullOrUndefined(signedIn)) throw new Error('signedIn');
		console.log('credentialsSetup');
		console.log(credentialsSetup);
		this._registrationEmailOptional=!credentialsSetup.EMAIL_REQUIRED_TO_REGISTER;
		this._usernameMinLength = !isNullOrUndefined(credentialsSetup.USERNAME_MIN_LENGTH)?credentialsSetup.USERNAME_MIN_LENGTH:1;
		this._usernameMaxLength = !isNullOrUndefined(credentialsSetup.USERNAME_MAX_LENGTH)?credentialsSetup.USERNAME_MAX_LENGTH:30;
		this._guestEnabled=credentialsSetup.GUEST_ENABLED;
		this.dispose = this.dispose.bind(this);
		this.guest = this.guest.bind(this);
		this.logIn = this.logIn.bind(this);
		this.register = this.register.bind(this);
		this._handleAuthenticateResponse = this._handleAuthenticateResponse.bind(this);
		this.loginViaEmail = this.loginViaEmail.bind(this);
		this.switchToRegister = this.switchToRegister.bind(this);
		this.switchToLogIn = this.switchToLogIn.bind(this);
		this.switchToGuest = this.switchToGuest.bind(this);
		this.switchToForgotPassword = this.switchToForgotPassword.bind(this);
		this.sendResetEmail = this.sendResetEmail.bind(this);
		this._setAuthenticationAction = this._setAuthenticationAction.bind(this);
		this._busyHandlesChanged = this._busyHandlesChanged.bind(this);
		this._setErrorMessage = this._setErrorMessage.bind(this);
		this._setErrorMessages = this._setErrorMessages.bind(this);
		this._setUsernameValid = this._setUsernameValid.bind(this);
		this._setEmailValid = this._setEmailValid.bind(this);
		this._setConfirmationEmailValid = this._setConfirmationEmailValid.bind(this);
		this._setPasswordValid = this._setPasswordValid.bind(this);
		this._validateFieldsForGuest = this._validateFieldsForGuest.bind(this);
		this._validateFieldsForLogIn = this._validateFieldsForLogIn.bind(this);
		this._validateFieldsForRegistration = this._validateFieldsForRegistration.bind(this);
		this._validateNewUsername = this._validateNewUsername.bind(this);
		this._handleCurrentUserIdChanged = this._handleCurrentUserIdChanged.bind(this);
		this.onEnterEmail = this.onEnterEmail.bind(this);
		this.onEnterUsername = this.onEnterUsername.bind(this);
		this.onEnterConfirmationEmail = this.onEnterConfirmationEmail.bind(this);
		this.onEnterPassword = this.onEnterPassword.bind(this);
		this._dispatchFocus = this._dispatchFocus.bind(this);
		this._setBusy = this._setBusy.bind(this);
		this._setInfoMessage = this._setInfoMessage.bind(this);
		this._validateFieldsForGuest = this._validateFieldsForGuest.bind(this);
		this._validateFieldsForLogIn = this._validateFieldsForLogIn.bind(this);
		this._validateFieldsForRegistration = this._validateFieldsForRegistration.bind(this);
		this._handleTokenAuthenticated = this._handleTokenAuthenticated.bind(this);
		this._validateFieldsForResetPasswordByEmail = this._validateFieldsForResetPasswordByEmail.bind(this);
		this._authenticationAction = defaultAuthenticationAction?defaultAuthenticationAction
			:(this._guestEnabled?AuthenticationAction.Guest:AuthenticationAction.LogIn);
		this._busyHandles = new Handles();
		this._usernameValid = true;
		this._emailValid = true;
		this._passwordValid = true;
		this._confirmationEmailValid = true;
		this._busyHandles.addEventListener('change', this._busyHandlesChanged);
		exposeBinding(this, 'username', ()=>this.username, (value)=>this.username= value);
		exposeBinding(this, 'email', ()=>this.email, (value)=>this.email= value);
		exposeBinding(this, 'confirmationEmail', ()=>this.confirmationEmail, (value)=>this.confirmationEmail= value);
		exposeBinding(this, 'password', ()=>this.password, (value)=>this.password= value);
		exposeBinding(this, 'busy', ()=>this.busy);
		exposeBinding(this, 'authenticationAction', ()=>this.authenticationAction);
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
		exposeBinding(this, 'errorMessage', ()=>this.errorMessage);
		exposeBinding(this, 'infoMessage', ()=>this.infoMessage);
		exposeBinding(this, 'usernameValid', ()=>this.usernameValid);
		exposeBinding(this, 'emailValid', ()=>this.emailValid);
		exposeBinding(this, 'confirmationEmailValid', ()=>this.confirmationEmailValid);
		exposeBinding(this, 'passwordValid', ()=>this.passwordValid);
		this._api.addEventListener('tokenauthenticated', this._handleTokenAuthenticated);
		CurrentUserId.addEventListener('changed', this._handleCurrentUserIdChanged);
	}
	get guestEnabled(){
		return this._guestEnabled;
	}
	get username(){
		return this._username;
	}
	set username(value){
		if(this._username===value)return;
		this._username = value;
		this.bindingsHandler.changed('username', value);
	}
	get registrationEmailOptional(){
		return this._registrationEmailOptional;
	}
	get email(){
		return this._email;
	}
	set email(value){
		if(this._email===value)return;
		this._email = value;
		this.bindingsHandler.changed('email', value);
	}
	get confirmationEmail(){
		return this._confirmationEmail;
	}
	set confirmationEmail(value){
		if(this._confirmationEmail===value)return;
		this._confirmationEmail = value;
		this.bindingsHandler.changed('confirmationEmail', value);		
	}
	get password(){
		return this._password;
	}
	set password(value){
		if(this._password===value)return;
		this._password = value;
		this.bindingsHandler.changed('password', value);
	}
	get authenticationAction(){
		return this._authenticationAction;
	}
	_setAuthenticationAction(value){
		this._setUsernameValid(true);
		this._setEmailValid(true);
		this._setConfirmationEmailValid(true);
		this._setPasswordValid(true);
		this._setErrorMessage(null);
		this._setInfoMessage(null);
		if(this._authenticationAction===value)return;
		this._authenticationAction = value;
		this.bindingsHandler.changed('authenticationAction', value);
	}
	get busy(){
		return this._busy;
	}
	_setBusy(value){
		if(this._busy===value)return;
		this._busy = value;
		this.bindingsHandler.changed('busy', value);
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible===value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
	}
	get errorMessage(){
		return this._errorMessage;
	}
	get infoMessage(){
		return this._infoMessage;
	}
	_setInfoMessage(value){
		if(this._infoMessage===value)return;
		this._infoMessage = value;
		this.bindingsHandler.changed('infoMessage', value);
	}
	get usernameValid(){
		return this._usernameValid;
	}
	_setUsernameValid(value){
		if(this._usernameValid===value)return;
		this._usernameValid = value;
		this.bindingsHandler.changed('usernameValid', value);
	}
	get emailValid(){
		return this._emailValid;
	}
	_setEmailValid(value){
		if(this._emailValid===value)return;
		this._emailValid = value;
		this.bindingsHandler.changed('emailValid', value);
	}
	get confirmationEmailValid(){
		return this._confirmationEmailValid;
	}
	_setConfirmationEmailValid(value){
		if(this._confirmationEmailValid===value)return;
		this._confirmationEmailValid = value;
		this.bindingsHandler.changed('confirmationEmailValid', value);
	}
	get passwordValid(){
		return this._passwordValid;
	}
	_setPasswordValid(value){
		if(this._passwordValid===value)return;
		this._passwordValid = value;
		this.bindingsHandler.changed('passwordValid', value);
	}
	_setErrorMessages(value){
		if(isNullOrUndefined(value)){
			this._setErrorMessage(value);
			return;
		}
		if(Array.isArray(value)){
			this._setErrorMessage(value.join('<br>'));
			return;
		}
		this._setErrorMessage(value);
	}
	_setErrorMessage(value){
		if(this._errorMessage===value)return;
		this._errorMessage = value;
		this.bindingsHandler.changed('errorMessage', value);
	}
	loginViaEmail(){
		this._setAuthenticationAction(AuthenticationAction.LogInViaEmail);
	}
	switchToRegister(){
		this._setAuthenticationAction(AuthenticationAction.Register);
	}
	switchToGuest(){
		this._setAuthenticationAction(AuthenticationAction.Guest);
	}
	switchToLogIn(){
		this._setAuthenticationAction(AuthenticationAction.LogIn);
	}
	switchToForgotPassword(){
		this._setAuthenticationAction(AuthenticationAction.ForgotPassword);
	}
	get emailPasswordLogInEnabled(){
		return this._credentialsSetup.EMAIL_PASSWORD_LOG_IN_ENABLED;
	}
	get usernamePasswordLogInEnabled(){
		return this._credentialsSetup.USERNAME_PASSWORD_LOG_IN_ENABLED;
	}
	guest(){
		if(!this._validateFieldsForGuest())return;
		const busyHandle = this._busyHandles.take();
		const {username}=this;
		this._api.logInGuest({username})
		.then(this._handleAuthenticateResponse)
		.then(busyHandle.dispose)
		.catch((error)=>{
			console.error(error);
			busyHandle.dispose();
		});
	}
	logIn(){
		if(!this._validateFieldsForLogIn())return;
		const busyHandle = this._busyHandles.take();
		const {email, username, password}=this;
		this._api.logIn({email, username, password})
		.then(this._handleAuthenticateResponse)
		.then(busyHandle.dispose)
		.catch((error)=>{
			console.error(error);
			busyHandle.dispose();
		});
	}
	register(){
		if(!this._validateFieldsForRegistration())return;
		const busyHandle = this._busyHandles.take();
		const {email, username, password}=this;
		this._api.register({email, username, password})
		.then(this._handleAuthenticateResponse)
		.then(busyHandle.dispose)
		.catch((error)=>{
			console.error(error);
			busyHandle.dispose();
		});
	}
	sendResetEmail(){
		this._setInfoMessage(null);
		this._setErrorMessage(null);
		if(!this._validateFieldsForResetPasswordByEmail())return;
		const busyHandle = this._busyHandles.take();
		const {email}=this;
		this._api.resetPasswordByEmail({email}).then(res=>{
			const {success} = res;
			if(success){
				this._setInfoMessage('Email sent! Please check your email. The email may be in the spam folder.');
				return;
			}
			this._setErrorMessage('A server error occured :(');
		})
		.then(busyHandle.dispose)
		.catch((error)=>{
			console.error(error);
			busyHandle.dispose();
		});
	}
	_handleAuthenticateResponse(authenticateResponse){
		if(!authenticateResponse.success){
			this._handleFailedAuthenticateResponse(authenticateResponse);
			return;
		}
		console.log(authenticateResponse);
		const {userId, additionalPayload, iat, token}=authenticateResponse;
		this._storage.setString('token', token);
		this.visible = false;
		this._setErrorMessage(null);
		IAT.set(iat);
		CurrentUserId.set(userId);
		this.password=null;
		console.log('about to call _signedIn from handleA');
		console.log(additionalPayload);
	this._signedIn({userId, additionalPayload});
		return;
	}
	onEnterUsername(){
		switch(this.authenticationAction){
			case AuthenticationAction.Guest:
				this.guest();
				return;
			case AuthenticationAction.Register:
				return;
			case AuthenticationAction.LogIn:
				return;
		}
	}
	onEnterEmail(){
		if(this.authenticationAction===AuthenticationAction.Register){
			this._dispatchFocus(AuthenticateFieldType.ConfirmationEmail);
			return;
		}
		this._dispatchFocus(AuthenticateFieldType.Password);
	}
	onEnterConfirmationEmail(){
		this._dispatchFocus(AuthenticateFieldType.Password);
	}
	onEnterPassword(){
		switch(this.authenticationAction){
			case AuthenticationAction.LogIn:
			case AuthenticationAction.LogInViaEmail:
				this.logIn();
				break;
			case AuthenticationAction.Register:
				this.register();
				break;
			case AuthenticationAction.Reset:
				this.sendResetEmail();
				break;
		}
	}
	_isEmailEmpty(email){
		return (isNullOrUndefined(email))||(email==='');
	}
	_validateFieldsForGuest(){
		const errorMessages = [];
		const usernameValid = this._validateNewUsername(errorMessages);
		this._setUsernameValid(usernameValid);
		this._setEmailValid(true);
		this._setConfirmationEmailValid(true);
		this._setPasswordValid(true);
		this._setErrorMessages(errorMessages);
		return usernameValid;
	}
	_validateFieldsForLogIn(){
		var emailValid = true, 
			passwordValid = true;
		const errorMessages = [];
		var usernameValid = true;
		const {email, username, password} = this;
		if(isNullOrUndefined(username)||username===''){
			errorMessages.push('Enter your username');
			usernameValid = false;
		}
		if(isNullOrUndefined(email)||email==='')
		{
			emailValid=false;
		}
		if(isNullOrUndefined(password)||password===''){
			passwordValid = false;
			errorMessages.push('Enter your password');
		}
		this._setUsernameValid(usernameValid);
		this._setEmailValid(true);
		this._setConfirmationEmailValid(true);
		this._setPasswordValid(passwordValid);
		this._setErrorMessages(errorMessages);
		return (this._registrationEmailOptional||emailValid)&&passwordValid&&usernameValid;
	}
	_validateFieldsForRegistration(){
		var emailValid = true, 
		confirmationEmailValid = true, 
		passwordValid = true, 
		errorMessages = [];
		
		const {email,confirmationEmail, password, username} = this;
		const usernameValid = this._validateNewUsername(errorMessages);
		
		const emailEmpty = this._isEmailEmpty(email);
		const confirmationEmailEmpty = this._isEmailEmpty(confirmationEmail);
		if(emailEmpty){
			if(!confirmationEmailEmpty)
			{	
				emailValid = false;
				errorMessages.push('Please fill in both email fields');
			}
			else{
				if(!this._registrationEmailOptional){
					emailValid = false;
					errorMessages.push('Please fill in the email fields');
				}
			}
		}
		else
		{
			if(confirmationEmailEmpty)
			{	
				confirmationEmailValid = false;
				errorMessages.push('Please fill in the confirmation email field');
			}
			else{
				if(email!==confirmationEmail)
				{
					confirmationEmailValid = false;
					errorMessages.push('Email and confirmation email did not match');
				}
			}
		}
		if(isNullOrUndefined(password)||password===''){
			errorMessages.push('You must enter a password');
			passwordValid = false;
		}
		this._setUsernameValid(usernameValid);
		this._setEmailValid(emailValid);
		this._setConfirmationEmailValid(confirmationEmailValid);
		this._setPasswordValid(passwordValid);
		this._setErrorMessages(errorMessages);
		return usernameValid&&emailValid&&confirmationEmailValid&&passwordValid;
	}
	_validateFieldsForResetPasswordByEmail(){
		var emailValid = true,
		errorMessages = [];
		
		const {email} = this;
		const emailEmpty = this._isEmailEmpty(email);
		if(emailEmpty){
			emailValid = false;
			errorMessages.push('Please fill in the email field');
		}
		this._setEmailValid(emailValid);
		this._setErrorMessages(errorMessages);
		return emailValid;
	}
	_validateNewUsername(errorMessages){
		const {username} = this;
		if(isNullOrUndefined(username)||username===''){
			errorMessages.push('You must enter a username');
			return false;
		}
		if(username.length<this._usernameMinLength
			||username.length>this._usernameMaxLength){
			errorMessages.push(`Username must be between ${this._usernameMinLength} and ${this._usernameMaxLength} characters long`);
			return false;
		}
		return true;
	}
	_handleFailedAuthenticateResponse(authenticateResponse){
		const {failedReason, subReason, delayRetrySeconds, minValue, maxValue }=authenticateResponse;
		var emailValid = true, 
		confirmationEmailValid = true, 
		passwordValid = true,
		usernameValid = true;
		switch(failedReason){
				
			case AuthenticationFailedReason.BadCredentials:
				this._setErrorMessage('Bad credentials');
				emailValid = false;
				passwordValid = false;
				break;
				
			case AuthenticationFailedReason.TooManyAttempts:
				this._setErrorMessage(`Too many attempts. Wait ${delayRetrySeconds} seconds`);
				break;
				
			case AuthenticationFailedReason.Busy:
				this._setErrorMessage(`System too busy. Please try again in a bit`);
				break;
				
			case AuthenticationFailedReason.Phone:
				//this._setPhoneValid(false);
				switch(subReason){
					case PhoneInvalidReason.AlreadyInUse:
						this._setErrorMessage(`Phone already in use`);
						break;
					default:
					case PhoneInvalidReason.Invalid:
						this._setErrorMessage(`Phone invalid`);
						break;
				}
				break;
				
			case AuthenticationFailedReason.Email:
				emailValid = false;
				switch(subReason){
					case EmailInvalidReason.AlreadyInUse:
						this._setErrorMessage(`Email already in use`);
						break;
					default:
					case EmailInvalidReason.Invalid:
						this._setErrorMessage(`Email invalid`);
						break;
				}
				break;
				
			case AuthenticationFailedReason.Password:
				passwordValid = false;
				switch(subReason){
					case PasswordInvalidReason.TooShort:
						this._setErrorMessage(`Password too short. Must be between ${minValue} and ${maxValue} characters long`);
						break;
					case PasswordInvalidReason.TooLong:
						this._setErrorMessage(`Password too long. Must be between ${minValue} and ${maxValue} characters long`);
						break;
					default:
						this._setErrorMessage(`Password invalid`);
						break;
				}
				break;
				
			case AuthenticationFailedReason.Username:
				usernameValid = false;
				switch(subReason){
					case UsernameInvalidReason.TooShort:
						this._setErrorMessage(`Username too short. Must be between ${minValue} and ${maxValue} characters long`);
						break;
					case UsernameInvalidReason.TooLong:
						this._setErrorMessage(`Username too long. Must be between ${minValue} and ${maxValue} characters long`);
						break;
					case UsernameInvalidReason.AlreadyInUse:
						this._setErrorMessage(`Username already in use`);
						break;
					default:
						this._setErrorMessage(`Username invalid`);
						break;
				}
				break;
				
			case AuthenticationFailedReason.UserId:
			case AuthenticationFailedReason.Unknown:
			default:
				this._setErrorMessage(`An unknown error occured`);
				break;
		}
		this._setUsernameValid(usernameValid);
		this._setEmailValid(emailValid);
		this._setConfirmationEmailValid(confirmationEmailValid);
		this._setPasswordValid(passwordValid);
		
	}
	_handleTokenAuthenticated({userId, userIdChanged, iat, additionalPayload}){
		this.visible = false;
		IAT.set(iat);
		CurrentUserId.set(userId);
		this._signedIn({userId, additionalPayload});
	}
	_busyHandlesChanged({hasHandles}){
		console.log('_busyHandlesChanged');
		this._setBusy(hasHandles);
	}
	_handleCurrentUserIdChanged({userId}){
		if(isNullOrUndefined(userId))
			this.visible = true;
	}
	_dispatchFocus(authenticateFieldType){
		this.dispatchEvent({type:'focus', authenticateFieldType});
	}
	dispose(){
		this._busyHandles.dispose();
		this.myBindings.dispose();
	}
}