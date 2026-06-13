import i from '../ui_core/i';
import './SnippetConnectionPairEditor.css';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import E from '../ui_core/E';
import _createButton from '../ui_core/_createButton';
import TextBox from '../tippler_ui/TextBox';
import Spinner from '../tippler_ui/Spinner';
import AuthenticationAction from '../enums/AuthenticationAction';
import GenericWindow from '../window/GenericWindow';
import WindowEventNames from '../window/WindowEventNames';
import isNullOrUndefined from '../core/isNullOrUndefined';
import AuthenticateFieldType from '../enums/AuthenticateFieldType';
import './LoginWindow.css';
export default class LoginWindow{
	constructor({model}){
		this._model = model;
		this.dispose= this.dispose.bind(this);
		this._authenticationActionChanged= this._authenticationActionChanged.bind(this);
		this._handleWindowMinimized= this._handleWindowMinimized.bind(this);
		this._visibleChanged= this._visibleChanged.bind(this);
		this._emailValidChanged= this._emailValidChanged.bind(this);
		this._confirmationEmailValidChanged= this._confirmationEmailValidChanged.bind(this);
		this._passwordValidChanged= this._passwordValidChanged.bind(this);
		this._errorMessageChanged= this._errorMessageChanged.bind(this);
		this._handleFocus= this._handleFocus.bind(this);
		this._disposes =[];
		
		this._element = E.div('login-window');
		this._window = new GenericWindow({tooltipMessage:null, name:'Login',
			noPosition:true,
			minimized:true, maximized:false, minimizable:false,
			maximizable:false, closeable:true, minimizeOnClose:true,
			resizable:false, dragable:false,
			element:this._element,
			removeElementHandledExternally:true, closeIcon:i('Close'),
			autoHeight:true
		});
		this._window.addEventListener(WindowEventNames.MINIMIZED, this._handleWindowMinimized);
		this._mainElement = this._window.getMainElement();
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
		this._textBoxConfirmEmail = new TextBox({
			className:'text-box-confirmation-email',  
			placeholder:'Confirm Email', 
			propertyName:'confirmationEmail', 
			model,
			methodNameOnEnter:'onEnterConfirmationEmail'});
		this._errorMessageElement = E.div('error-message');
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
		this._spinner = new Spinner({model, propertyNameVisible:'busy'});
		this._disposes.push(this._textBoxEmail.dispose);
		this._disposes.push(this._textBoxConfirmEmail.dispose);
		this._disposes.push(this._textBoxPassword.dispose);
		this._disposes.push(this._spinner.dispose);
		[this._textBoxEmail.element, this._textBoxConfirmEmail.element, this._textBoxPassword.element,
		this._errorMessageElement,
			this._buttonLogin, this._buttonRegister,  this._buttonLoginViaEmail, 
			this._buttonSendResetEmail,
			this._buttonSwitchToRegister, this._buttonSwitchToLogin,
			this._buttonSwitchToForgotPassword]
			.forEach(element=>this._mainElement.appendChild(element));
		PropertyBindingFactory.standard(this, model, 'authenticationAction', this._authenticationActionChanged);
		PropertyBindingFactory.standard(this, model, 'visible', this._visibleChanged);
		PropertyBindingFactory.standard(this, model, 'emailValid', this._emailValidChanged);
		PropertyBindingFactory.standard(this, model, 'confirmationEmailValid', this._confirmationEmailValidChanged);
		PropertyBindingFactory.standard(this, model, 'passwordValid', this._passwordValidChanged);
		PropertyBindingFactory.standard(this, model, 'errorMessage', this._errorMessageChanged);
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
		this._window.setName(AuthenticationAction.getDescription(value));
	}
	_visibleChanged(value){
		if(value){
			this._window.unminimize();
			this._textBoxEmail.element.focus();
		}
		else
			this._window.minimize();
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
		this._errorMessageElement.textContent = isNullOrUndefined(value)?'':value;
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
		this._window.dispose();
	}
}