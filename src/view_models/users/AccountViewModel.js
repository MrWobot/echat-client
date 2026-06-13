import enableAcceptBindings from '../../mvvm/enableAcceptBindings';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import UserProfileViewModel from './UserProfileViewModel';
export default class AccountViewModel{
	constructor({logOut, showMyProfile, showAssociatesEditor}){
		this._logOut = logOut;
		this.showAssociatesEditor = showAssociatesEditor;
		this.showMyProfile=showMyProfile;
		this.showAssociatesEditor = this.showAssociatesEditor.bind(this);
		this.logOut = this.logOut.bind(this);
		this.showAccountWindow= this.showAccountWindow.bind(this);
		this.clickedAccountButtonInAccountWindow= this.clickedAccountButtonInAccountWindow.bind(this);
		this.dispose= this.dispose.bind(this);
		this._windowVisible=false;
		this._nAssociateNotifications=8;
		exposeBinding(this, 'windowVisible', ()=>this.windowVisible, (value)=>this.windowVisible = value);
		exposeBinding(this, 'nAssociateNotifications', ()=>this.nAssociateNotifications);
		exposeBinding(this, 'initials', ()=>this.initials);
	}
	get initials(){
		return "HJ";
	}
	get windowVisible(){
		return this._windowVisible;
	}
	set windowVisible(value){
		if(this._windowVisible===value)return;
		this._windowVisible = value;
		this.bindingsHandler.changed('windowVisible', value);
	}
	get nAssociateNotifications(){
		return this._nAssociateNotifications;
	}
	clickedAccountButtonInAccountWindow(){
		
	}
	showAccountWindow(){
		this.windowVisible = true;
	}
	logOut(){
		this._logOut();
		this.windowVisible = false;
	}
	dispose(){
		this.bindingsHandler?.dispose();
	}
}