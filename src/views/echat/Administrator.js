import i from '../../ui_core/i';
import E from '../../ui_core/E';
import MultiSelect  from '../../tippler_ui/MultiSelect';
import _createImageHoverButton  from '../../ui_core/_createImageHoverButton';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import _createAvatar from '../../components/_createAvatar';
import './Administrator.scss';
export default class Administrator{
	constructor({model}){
		const disposes = (this._disposes = []);
		this._element = E.div('administrator');
		this.dispose= this.dispose.bind(this);
		const avatarElement = _createAvatar(model.userProfileSummary, disposes);
		const rhsElement = E.div('rhs');
		const usernameElement = E.div('username');
		[avatarElement, rhsElement]
			.forEach(e=>this._element.appendChild(e));
		this._multiSelectPrivilages = new MultiSelect({model, itemTextName:'text', itemValueName:'value', 
				className:'privilages', propertyNameItems:'allPrivilages', propertyNameSelectedValues:'privilages'});
		const topElement = E.div('top');
		[topElement, this._multiSelectPrivilages.element]
			.forEach(e=>rhsElement.appendChild(e));
		const removeButton = _createImageHoverButton(i('Delete'), i('DeleteHover'),
			'remove-button', model.remove, disposes, true);
		[usernameElement, removeButton]
			.forEach(e=>topElement.appendChild(e));
		PropertyBindingFactory.standard(this, model, 'username', (username)=>usernameElement.textContent = username?username:'');
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.myBindings?.dispose();
		this.element.parentNode?.removeChild(this.element);
		this._multiSelectPrivilages.dispose();
	}
}