import E from '../../ui_core/E';
import i from '../../ui_core/i';
import _menuToggleButton from './_menuToggleButton';
import UserProfilesPanel from '../users/UserProfilesPanel';
import AssociatesMenu from '../users/AssociatesMenu';
import './Users.css';
export default class Users{
	constructor({model}){
		const disposes = [];
		this._disposes = disposes;
		this.dispose = this.dispose.bind(this);
		this._userProfilesPanel = new UserProfilesPanel({model});
		this._element = E.div('users');
		this._element.appendChild(this._userProfilesPanel.element);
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
	dispose(){
		this._userProfilesPanel.dispose();
	}
}