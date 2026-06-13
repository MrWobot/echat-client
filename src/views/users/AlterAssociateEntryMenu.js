import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory'; 
import E from '../../ui_core/E';
import i from '../../ui_core/i';
import CancelButton  from '../../components/CancelButton';
import GoAheadButton  from '../../components/GoAheadButton';
import AboutAssociate  from './AboutAssociate';
import AssociateEntryType  from '../../enums/AssociateEntryType';
import MultiSelect  from '../../tippler_ui/MultiSelect';
import EditableTextBlock from '../../tippler_ui/EditableTextBlock';
import Button from '../../tippler_ui/Button';
import GenericPopupMenu from '../../components/GenericPopupMenu';
import './AlterAssociateEntryMenu.scss';
export default class AlterAssociateEntryMenu extends GenericPopupMenu{
	constructor({model}){
		super({
			model,
			className:'alter-associate-entry-menu',
			title:'Alter',
			hideOnClickedOff:true,
			propertyNameVisible:'visible',
			hasBlocker:true
		});
		this._model = model;
		const disposes = this._disposes;
		this._associateEntryTypeChanged = this._associateEntryTypeChanged.bind(this);
		const innerElement = this._innerElement;
		PropertyBindingFactory.standard(this, model, 'associateEntryType', this._associateEntryTypeChanged);
		this._multiSelect = new MultiSelect({model, itemTextName:'text', itemValueName:'value', 
			propertyNameItems:'associateTypes', propertyNameSelectedValues:'newAssociateTypes'});
		innerElement.appendChild(this._multiSelect.element);
		this._goAheadButton =
		new Button({model, img:i('Tick2'), 
			imgHovering:i('Tick'), 
			imgDisabled:i('Tick2'), 
			imgHoveringDisabled:i('Tick2'), 
			className:'go-ahead', 
			propertyNameDisabled:'isNotModification',
			click:model.goAhead, propertyNameText:'goAheadText'
		});
		innerElement.appendChild(this._goAheadButton.getElement());
		this._additionalElements = [this._multiSelect.itemsElement]; 
	}
	get element(){
		return this._element;
	}
	_associateEntryTypeChanged(value){
		let title;
		switch(value){
			case AssociateEntryType.ReceivedRequest:
				title = 'Counter-request';
			break;
			case AssociateEntryType.SentRequest:
				title ='Alter sent request';
			break;
			case AssociateEntryType.MyAssociates:
				title = 'Alter friend type';
			break;
			case AssociateEntryType.AddAssociate:
				title = 'Add friend/associate';
			break;
			default:
				title = 'if seeing this didnt work right';
		}
		this._titleElement.textContent = title;
	}
	dispose(){
		this._goAheadButton.dispose();
		this._multiSelect.dispose();
		this._disposes.forEach(d=>d());
		this.myBindings?.dispose();
		if(this._element.parentNode)
			this._element.parentNode.removeChild(this._element);
	}
}