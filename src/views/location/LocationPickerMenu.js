import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory'; 
import GenericPopupMenu from '../../components/GenericPopupMenu';
import E from '../../ui_core/E';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import LocationPicker from '../../tippler_ui/LocationPicker';
import Button from '../../tippler_ui/Button';
import './LocationPickerMenu.css';
export default class LocationPickerMenu extends GenericPopupMenu{
	constructor({model}){
		super({
			model,
			className: 'location-picker-menu',
			title: 'Pick Location',
			hideOnClickedOff:true,
			hasBlocker:true
		});
		const disposes = [];
		this._disposes =  disposes;
		this._model = model;
		this.dispose= this.dispose.bind(this);
		this._locationPicker = new LocationPicker({
			model,
			propertyNameLatLng:'latLng', 
			propertyNameBusy:'busy',
			propertyNameFormattedAddress:'formattedAddress',
			propertyNameAddressComponents:'addressComponents',
			propertyNameTextSearchExpanded:'textSearchExpanded',
			propertyNamePlaceName:'placeName'
		});
		this._buttonSave = new Button({
			className:'button-save', model, img:i('Save'),
			imgHovering:i('SaveHover'), imgDisabled:i('Save'),
			propertyNameDisabled:'saveDisabled', click:model.save, text:'Save'
		});
		this._innerElement.appendChild(this._locationPicker.element);
		this._innerElement.appendChild(this._buttonSave.getElement());
		PropertyBindingFactory.standard(this, model, 'visible', this._visibleChanged);
	}
	get element(){
		return this._element;
	}
	_visibleChanged(value){
		_addElseRemoveClass(value, 'visible', this._element);
	}
	dispose(){
		this._locationPicker.dispose();
		this._disposes.forEach(d=>d());
		this.myBindings?.dispose();
	}
}