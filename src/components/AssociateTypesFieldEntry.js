import E from '../ui_core/E';
import _dynamicIcon from '../ui_core/_dynamicIcon';
import AssociateType from '../enums/AssociateType';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
export default class AssociateTypesFieldEntry{
	constructor({associateType}){
		this._element = E.div('entry');
		const textElement = E.div('text');
		textElement.innerHTML = AssociateType.getString(associateType);
		const iconWrapperElement = E.div('icon-wrapper');
		const iconElement = _dynamicIcon('icon', AssociateType.getIconSrc(associateType),
			disposes);
		iconWrapperElement.appendChild(iconElement);
		this._element.appendChild(iconWrapperElement);
		this._element.appendChild(textElement);
	}
	get element(){
		return this._element;
	}
}