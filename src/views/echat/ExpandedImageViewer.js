import E from '../../ui_core/E';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import LoopBreak from '../../core/LoopBreak';
import EfficientMoveCycle from '../../ui_core/EfficientMoveCycle';
import TwoFingerTouch from '../../ui_core/TwoFingerTouch';
import FrequencyLimitedCallback from '../../core/FrequencyLimitedCallback';
import _createImageHoverButton from '../../ui_core/_createImageHoverButton';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import GenericPopupMenu from '../../components/GenericPopupMenu';
import i from '../../ui_core/i';
import _dynamicIcon from '../../ui_core/_dynamicIcon';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import _loadMultimediaImage from '../../views/_loadMultimediaImage';
import ZoomableDragable from '../../components/ZoomableDragable';
import './ExpandedImageViewer.scss';
export default class ExpandedImageViewer extends GenericPopupMenu{
	constructor({model}){
		super({
			model,
			className:'expanded-image-viewer',
			title:'Image Viewer',
			hideOnClickedOff:true,
			propertyNameVisible:'visible',
			hasBlocker:true
		});
		this._zoomableDragable = new ZoomableDragable({
			model, 
			propertyNameSrc:'src',
			propertyNameZoom:'zoom', 
			propertyNamePosition:'position'
		});
		this._innerElement.appendChild(this._zoomableDragable.element);
	}
	dispose(){
		this._zoomableDragable.dispose();
	}
}