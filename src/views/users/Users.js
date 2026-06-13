import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory'; 
import GenericWindow from '../../window/GenericWindow';
import WindowEventNames from '../../window/WindowEventNames';
import E from '../../ui_core/E';
import _createImageButton from '../../ui_core/_createImageButton';
import _createButton from '../../ui_core/_createButton';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import AccountWindow   from './AccountWindow';
import UserProfile from './UserProfile';
import UsersShowing from '../../enums/UsersShowing';
import AssociatesEditorPanel from './AssociatesEditorPanel';
import _menuToggleButton from '../echat/_menuToggleButton';
import './Users.css';
export default class Users{
	constructor({model}){
		const disposes = [];
		this._disposes =  disposes;
		this.dispose = this.dispose.bind(this);
		this._createUserProfile = this._createUserProfile.bind(this);
		this._createShowing = this._createShowing.bind(this);
		this._mapUserIdToUserProfile = new Map();
		this._element = E.div('users');
		this._accountWindow = new AccountWindow({accountViewModel:model.account});
		PropertyBindingFactory.carryOverChildViewModelAsChildView(this, 
			model, 'associatesEditor', 
			(model)=>new AssociatesEditorPanel({model}),
			(newView, oldView)=>{
				if(!isNullOrUndefined(oldView))
					this._element.removeChild(oldView.element);
				if(!isNullOrUndefined(newView))
					this._element.appendChild(newView.element);
			});
		PropertyBindingFactory.carryOverChildViewModelAsChildView(this, 
			model, 'myUserProfile', (model)=>new UserProfile({model}), (newView, oldView)=>{
				if(!isNullOrUndefined(oldView))
					this._element.removeChild(oldView.element);
				if(!isNullOrUndefined(newView))
					this._element.appendChild(newView.element);
			});
		this._propertyBindingUserProfile = PropertyBindingFactory.carryOverChildViewModelAsChildView(
			this, model, 'userProfile', this._createUserProfile,(newView, oldView)=>{
				if(!isNullOrUndefined(oldView))
					this._element.removeChild(oldView.element);
				if(!isNullOrUndefined(newView))
					this._element.appendChild(newView.element);
			});
		PropertyBindingFactory.standard(this, model, 'showing', this._createShowing);
		this._menuHeaderElements = [
			_menuToggleButton({
				disposes, 
				img:i('Users'), 
				imgActive:i('UsersHover'), 
				className:'button-users', 
				me:this, 
				model, 
				propertyNameToggled:'menuExpanded'
			})
		];
	}
	get element(){
		return this._element;
	}
	get menuHeaderElements(){
		return this._menuHeaderElements;
	}
	_createUserProfile(model){
		const userProfile = new UserProfile({model});
		this._element.appendChild(userProfile.element);
		return userProfile;
	}
	_createShowing(value){
		if(!isNullOrUndefined(this._currentShowingClassName))
			this._element.classList.remove(this._currentShowingClassName);
		if(isNullOrUndefined(value)){
			this._currentShowingClassName = null;
			return;
		}
		this._currentShowingClassName = UsersShowing.getClassName(value);
		this._element.classList.add(this._currentShowingClassName);
	}
	dispose(){
		this._accountWindow.dispose();
		this._disposes.forEach(d=>d());
		this.myBindings.dispose();
	}
}