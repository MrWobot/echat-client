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
export default class ThemeViewModel{
	constructor({model, setActive}){
		const {name, icons, styles} = model;
		this._setActive=setActive;
		this._name = name;
		this._icons = icons;
		this._styles = styles;
		this._active = false;
		this.activate= this.activate.bind(this);
		exposeBinding(this, 'active', ()=>this.active, (value)=>this.active = value);
	}
	get name(){
		return this._name;
	}
	get icons(){
		return this._icons;
	}
	get styles(){
		return this._styles;
	}
	get active(){
		return this._active;
	}
	set active(value){
		if(this._active===value)return;
		this._active = value;
		this.bindingsHandler.changed('active', value);
	}
	activate(){
		this._setActive(this.name);
	}
}