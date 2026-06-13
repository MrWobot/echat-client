import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import E from '../ui_core/E';
import _createButton from '../ui_core/_createButton';
import TextBox from '../tippler_ui/TextBox';
import Spinner from '../tippler_ui/Spinner';
import AuthenticationAction from '../enums/AuthenticationAction';
import isNullOrUndefined from '../core/isNullOrUndefined';
import AuthenticateFieldType from '../enums/AuthenticateFieldType';
import spinner1 from '../components/spinners/spinner1';
import _addElseRemoveClass from '../ui_core/_addElseRemoveClass';
import './LogIn.css';
export default class LogIn{
	constructor({model}){
		this._model = model;
		this.dispose= this.dispose.bind(this);
		this._authenticationActionChanged= this._authenticationActionChanged.bind(this);
		this._handleWindowMinimized= this._handleWindowMinimized.bind(this);
		this._usernameValidChanged= this._usernameValidChanged.bind(this);
		this._emailValidChanged= this._emailValidChanged.bind(this);
		this._confirmationEmailValidChanged= this._confirmationEmailValidChanged.bind(this);
		this._passwordValidChanged= this._passwordValidChanged.bind(this);
		this._infoMessageChanged = this._infoMessageChanged.bind(this);
		this._errorMessageChanged= this._errorMessageChanged.bind(this);
		this._handleFocus= this._handleFocus.bind(this);
		this._disposes =[];
		
		this._element = E.div('log-in');
		if(model.registrationEmailOptional){
			this._element.classList.add('registration-email-optional');
		}
		this._titleElement = E.div('title');
		this._element.appendChild(this._titleElement);
		this._titleTextElement = E.div('text');
		this._titleElement.appendChild(this._titleTextElement);
		this._fieldsElement = E.div('fields');
		this._element.appendChild(this._fieldsElement);
		
		const toNamedField = (name, className, textBox, isEmail)=>{
			const element = E.div(className);
			element.classList.add('field');
			const titleElement = E.div('title');
			let title = name;
			/*if(isEmail){
				title+='<div class="optional">(optional)</div>';
			}*/
			titleElement.innerHTML = title;
			element.appendChild(titleElement);
			element.appendChild(textBox.element);
			return element;
		};

		this._textBoxUsername = new TextBox({
			className:'text-box-username',  
			placeholder:'Username', 
			propertyName:'username', 
			model,
			methodNameOnEnter:'onEnterUsername'});
		this._textBoxUsername.element.name = 'username';
		this._textBoxUsername.element.id = 'username';
		this._textBoxUsername.element.autocomplete="on";
		this._textBoxUsername.element['autocompletetype'] = 'username';
		this._textBoxUsername.element.autocomplete = 'username';
		const fieldUsernameElement = toNamedField('Username', 'username-field', this._textBoxUsername);

		this._textBoxEmail = new TextBox({
			className:'text-box-email',  
			placeholder:'Email', 
			propertyName:'email', 
			model,
			methodNameOnEnter:'onEnterEmail'});
		this._textBoxEmail.element.name = 'email';
		this._textBoxEmail.element.id = 'email';
		this._textBoxEmail.element.autocomplete="on";
		this._textBoxEmail.element['autocompletetype'] = 'email';
		this._textBoxEmail.element.autocomplete = 'email';
		const fieldEmailElement = toNamedField('Email', 'email-field', 
			this._textBoxEmail, true);

		this._textBoxPassword = new TextBox({
			isPassword:true, 
			className:'text-box-password',  
			placeholder:'Password', 
			propertyName:'password', 
			model,
			methodNameOnEnter:'onEnterPassword'});
		this._textBoxPassword.element.name = 'password';
		this._textBoxPassword.element.id = 'password';
		this._textBoxPassword.element['autocompletetype'] = 'password';
		const fieldPasswordElement = toNamedField('Password', 'password-field', 
			this._textBoxPassword);

		this._textBoxConfirmEmail = new TextBox({
			className:'text-box-confirmation-email',  
			placeholder:'Confirm Email', 
			propertyName:'confirmationEmail', 
			model,
			methodNameOnEnter:'onEnterConfirmationEmail'});
		const fieldConfirmEmailElement = toNamedField('Confirmation Email', 
			'confirmation-email-field', this._textBoxConfirmEmail, true);


		this._errorMessageElement = E.div('error-message');
		this._infoMessageElement = E.div('info-message');
		if(model.guestEnabled){//TODO might be duplicate unused button
			this._buttonGuest = _createButton(
				'Chat as guest', 
				'button-guest', 
				model.guest,
				this._disposes
			);
		}
		this._buttonLogin = _createButton(
			'Log In', 
			'button-log-in', 
			model.logIn, 
			this._disposes
		);
		this._buttonRegister = _createButton(
			'Register', 
			'button-register', 
			model.register, 
			this._disposes
		);
		this._buttonSwitchToRegister = _createButton(
			'Register', 
			'button-switch-to-register', 
			model.switchToRegister, 
			this._disposes
		);
		if(model.guestEnabled){
			this._buttonSwitchToGuest = _createButton(
				'Guest', 
				'button-switch-to-guest', 
				model.switchToGuest, 
				this._disposes
			);
		}
		this._buttonSwitchToLogin = _createButton(
			'Log In', 
			'button-switch-to-log-in', 
			model.switchToLogIn, 
			this._disposes
		);
		this._buttonSwitchToForgotPassword = _createButton(
			'forgot password', 
			'button-switch-to-forgot-password', 
			model.switchToForgotPassword, 
			this._disposes
		);
		this._buttonLoginViaEmail = _createButton(
			'Login Via Email', 
			'button-log-in-via-email', 
			model.loginViaEmail, 
			this._disposes
		);
		this._buttonSendResetEmail = _createButton(
			'Send Reset Email', 
			'button-send-reset-email', 
			model.sendResetEmail, 
			this._disposes
		);
		this._spinnerElement = new spinner1();
		PropertyBindingFactory.standard(this, model, 'busy', (busy)=>_addElseRemoveClass(busy, 'busy', this._element));
		this._disposes.push(this._textBoxUsername.dispose);
		this._disposes.push(this._textBoxEmail.dispose);
		this._disposes.push(this._textBoxConfirmEmail.dispose);
		this._disposes.push(this._textBoxPassword.dispose);
		[ 
			this._buttonSwitchToGuest, 
			this._buttonSwitchToLogin,
			this._buttonSwitchToRegister
		]
		.filter(e=>!isNullOrUndefined(e)).forEach(e=>this._titleElement.appendChild(e));

		const buttonsElement = E.div('buttons');
		[
			this._buttonSendResetEmail, 
			this._buttonLogin,
			this._buttonRegister,  
			this._buttonLoginViaEmail,
			this._buttonGuest,
			this._buttonSwitchToForgotPassword
		]
		.filter(e=>!isNullOrUndefined(e))
		.forEach(e=>buttonsElement.appendChild(e));
		[fieldUsernameElement, fieldEmailElement, fieldConfirmEmailElement, fieldPasswordElement,
			this._errorMessageElement, this._infoMessageElement, buttonsElement
		].forEach(element=>this._fieldsElement.appendChild(element));
		this._element.appendChild(this._spinnerElement);
		PropertyBindingFactory.standard(this, model, 'authenticationAction', this._authenticationActionChanged);
		PropertyBindingFactory.standard(this, model, 'emailValid', this._emailValidChanged);
		PropertyBindingFactory.standard(this, model, 'confirmationEmailValid', this._confirmationEmailValidChanged);
		PropertyBindingFactory.standard(this, model, 'passwordValid', this._passwordValidChanged);
		PropertyBindingFactory.standard(this, model, 'usernameValid', this._usernameValidChanged);
		PropertyBindingFactory.standard(this, model, 'errorMessage', this._errorMessageChanged);
		PropertyBindingFactory.standard(this, model, 'infoMessage', this._infoMessageChanged);
		if(model.emailPasswordLogInEnabled){
			this._element.classList.add('email-password-log-in-enabled');
		}
		if(model.usernamePasswordLogInEnabled){
			this._element.classList.add('username-password-log-in-enabled');
		}
		model.addEventListener('focus', this._handleFocus);
	}	
	get element(){
		return this._element;
	}
	_handleWindowMinimized(){
		this._model.visible = false;
	}
	_authenticationActionChanged(value){
		if(this._currentAuthenticationActionCssClass){
			this._element.classList.remove(this._currentAuthenticationActionCssClass);
			this._currentAuthenticationActionCssClass = null;
		}
		this._currentAuthenticationActionCssClass = AuthenticationAction.getCssClass(value);
		this._element.classList.add(this._currentAuthenticationActionCssClass);
		this._titleTextElement.textContent = AuthenticationAction.getDescription(value);
	}
	_usernameValidChanged(value){
		if(value){
			this._element.classList.add('username-valid');
			this._element.classList.remove('username-invalid');
		}
		else
		{
			this._element.classList.remove('username-valid');
			this._element.classList.add('username-invalid');
		}
	}
	_emailValidChanged(value){
		if(value){
			this._element.classList.add('email-valid');
			this._element.classList.remove('email-invalid');
		}
		else
		{
			this._element.classList.remove('email-valid');
			this._element.classList.add('email-invalid');
		}
	}
	_confirmationEmailValidChanged(value){
		if(value){
			this._element.classList.add('confirmation-email-valid');
			this._element.classList.remove('confimation-email-invalid');
		}
		else
		{
			this._element.classList.remove('confirmation-email-valid');
			this._element.classList.add('confirmation-email-invalid');
		}
	}
	_passwordValidChanged(value){
		if(value){
			this._element.classList.add('password-valid');
			this._element.classList.remove('password-invalid');
		}
		else
		{
			this._element.classList.remove('password-valid');
			this._element.classList.add('password-invalid');
		}
	}
	_errorMessageChanged(value){
		if(isNullOrUndefined(value)||value.length<1){
			this._errorMessageElement.innerHTML = '';
			this._element.classList.remove('error-message-visible');
		}
		else
		{
			this._errorMessageElement.innerHTML = value;
			this._element.classList.add('error-message-visible');
		}
	}
	_infoMessageChanged(value){
		if(isNullOrUndefined(value)||value.length<1){
			this._infoMessageElement.textContent = '';
			this._element.classList.remove('info-message-visible');
		}
		else
		{
			this._infoMessageElement.textContent = value;
			this._element.classList.add('info-message-visible');
		}
	}
	_handleFocus({authenticateFieldType}){
		switch(authenticateFieldType){
			case AuthenticateFieldType.Password:
				this._textBoxPassword.element.focus();
			break;
			case AuthenticateFieldType.Email:
				this._textBoxEmail.element.focus();
			break;
			case AuthenticateFieldType.ConfirmationEmail:
				this._textBoxConfirmEmail.element.focus();
			break;
		}
	}
	dispose(){
		this.myBindings.dispose();
		this._disposes.forEach(d=>d());
	}
}