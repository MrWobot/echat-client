import EfficientMoveCycle from '../../ui_core/EfficientMoveCycle';
import isNullOrUndefined from '../../core/isNullOrUndefined';
export default function DragManager(params){
		var self = this;
		var handle = params.handle;
		var stopPropagation = params.stopPropagation;
		var efficientMovingCycle = new EfficientMoveCycle({element:handle.getElement(), stopPropagation:stopPropagation,
			onStart, onMove, onEnd});
		var localConstraints;
		var offsets;
		function onStart(e){
			self.onStart&&self.onStart(e);
			offsets = getOffsets(e);
			localConstraints = handle.getConstraints();
		};
		function onMove(e){
			var newLocalPosition = getNewLocalPosition(e);
			constrainNewLocalPosition(newLocalPosition);
			handle.setPosition(newLocalPosition);
		};
		function onEnd(){
			handle.endDrag&&handle.endDrag();
		};
		function constrainNewLocalPosition(localPosition){
			if(localPosition.x>localConstraints.maxX)
				localPosition.x=localConstraints.maxX;
			else
				if(localPosition.x<localConstraints.minX)
					localPosition.x = localConstraints.minX;
			if(localPosition.y>localConstraints.maxY)
				localPosition.y=localConstraints.maxY;
			else
				if(localPosition.y<localConstraints.minY)
					localPosition.y = localConstraints.minY;
		}
		function getOffsets(e){
			var absolute = handle.getAbsolutePosition(e);
			return {x:handle.getX() - absolute.left, 
					y:handle.getY() - absolute.top};
		}
		function getNewLocalPosition(e){
			return {x:e.pageX + offsets.x, y:e.pageY + offsets.y};
		}
	}